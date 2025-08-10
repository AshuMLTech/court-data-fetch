import { api, APIError } from "encore.dev/api";
import { courtDB } from "./db";
import type { CaseSearchRequest, CaseSearchResponse } from "./types";
import { scrapeCaseData } from "./scraper";

// Searches for case details from Delhi High Court
export const searchCase = api<CaseSearchRequest, CaseSearchResponse>(
  { expose: true, method: "POST", path: "/court/search" },
  async (req) => {
    const { caseType, caseNumber, filingYear } = req;

    // Validate input
    if (!caseType || !caseNumber || !filingYear) {
      throw APIError.invalidArgument("Case type, case number, and filing year are required");
    }

    if (filingYear < 1950 || filingYear > new Date().getFullYear()) {
      throw APIError.invalidArgument("Invalid filing year");
    }

    // Sanitize inputs to prevent injection attacks
    const sanitizedCaseType = caseType.replace(/[^a-zA-Z0-9().\-_\s]/g, '');
    const sanitizedCaseNumber = caseNumber.replace(/[^a-zA-Z0-9\-_]/g, '');

    if (!sanitizedCaseType || !sanitizedCaseNumber) {
      throw APIError.invalidArgument("Invalid characters in case type or number");
    }

    let queryLogId: number;
    
    try {
      // Log the query attempt
      const logResult = await courtDB.queryRow<{ id: number }>`
        INSERT INTO query_logs (case_type, case_number, filing_year, success)
        VALUES (${sanitizedCaseType}, ${sanitizedCaseNumber}, ${filingYear}, false)
        RETURNING id
      `;
      queryLogId = logResult!.id;

      // Scrape case data from Delhi High Court
      const scrapedData = await scrapeCaseData(sanitizedCaseType, sanitizedCaseNumber, filingYear);

      if (!scrapedData.success) {
        // Update query log with error
        await courtDB.exec`
          UPDATE query_logs 
          SET error_message = ${scrapedData.error}, raw_response = ${scrapedData.rawHtml || ''}
          WHERE id = ${queryLogId}
        `;
        
        return {
          success: false,
          orders: [],
          message: scrapedData.error || "Failed to fetch case data"
        };
      }

      // Store or update case details
      const caseResult = await courtDB.queryRow<{ id: number }>`
        INSERT INTO case_details (
          case_type, case_number, filing_year, parties_plaintiff, parties_defendant,
          filing_date, next_hearing_date, case_status
        ) VALUES (
          ${sanitizedCaseType}, ${sanitizedCaseNumber}, ${filingYear}, ${scrapedData.partiesPlaintiff || null},
          ${scrapedData.partiesDefendant || null}, ${scrapedData.filingDate || null},
          ${scrapedData.nextHearingDate || null}, ${scrapedData.caseStatus || null}
        )
        ON CONFLICT (case_type, case_number, filing_year)
        DO UPDATE SET
          parties_plaintiff = EXCLUDED.parties_plaintiff,
          parties_defendant = EXCLUDED.parties_defendant,
          filing_date = EXCLUDED.filing_date,
          next_hearing_date = EXCLUDED.next_hearing_date,
          case_status = EXCLUDED.case_status,
          last_updated = CURRENT_TIMESTAMP
        RETURNING id
      `;

      const caseId = caseResult!.id;

      // Store orders with pagination support
      const orders = [];
      if (scrapedData.orders && scrapedData.orders.length > 0) {
        // Clear existing orders for this case
        await courtDB.exec`DELETE FROM case_orders WHERE case_id = ${caseId}`;

        for (const order of scrapedData.orders) {
          const orderResult = await courtDB.queryRow<{ id: number }>`
            INSERT INTO case_orders (case_id, order_date, order_title, pdf_url, pdf_filename)
            VALUES (${caseId}, ${order.orderDate || null}, ${order.orderTitle || null}, 
                    ${order.pdfUrl || null}, ${order.pdfFilename || null})
            RETURNING id
          `;
          
          orders.push({
            id: orderResult!.id,
            caseId,
            orderDate: order.orderDate,
            orderTitle: order.orderTitle,
            pdfUrl: order.pdfUrl,
            pdfFilename: order.pdfFilename,
            createdAt: new Date().toISOString()
          });
        }
      }

      // Update query log as successful
      await courtDB.exec`
        UPDATE query_logs 
        SET success = true, raw_response = ${scrapedData.rawHtml || ''}, 
            parsed_data = ${JSON.stringify(scrapedData)}
        WHERE id = ${queryLogId}
      `;

      // Get the stored case details
      const caseDetails = await courtDB.queryRow<{
        id: number;
        case_type: string;
        case_number: string;
        filing_year: number;
        parties_plaintiff: string | null;
        parties_defendant: string | null;
        filing_date: string | null;
        next_hearing_date: string | null;
        case_status: string | null;
        last_updated: string;
      }>`
        SELECT * FROM case_details WHERE id = ${caseId}
      `;

      return {
        success: true,
        caseDetails: {
          id: caseDetails!.id,
          caseType: caseDetails!.case_type,
          caseNumber: caseDetails!.case_number,
          filingYear: caseDetails!.filing_year,
          partiesPlaintiff: caseDetails!.parties_plaintiff || undefined,
          partiesDefendant: caseDetails!.parties_defendant || undefined,
          filingDate: caseDetails!.filing_date || undefined,
          nextHearingDate: caseDetails!.next_hearing_date || undefined,
          caseStatus: caseDetails!.case_status || undefined,
          lastUpdated: caseDetails!.last_updated
        },
        orders,
        message: "Case data retrieved successfully"
      };

    } catch (error) {
      console.error("Error searching case:", error);
      
      // Update query log with error if we have the ID
      if (queryLogId!) {
        await courtDB.exec`
          UPDATE query_logs 
          SET error_message = ${error instanceof Error ? error.message : 'Unknown error'}
          WHERE id = ${queryLogId}
        `;
      }

      throw APIError.internal("Failed to search case data");
    }
  }
);
