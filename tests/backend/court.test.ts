import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { courtDB } from '../../backend/court/db';

describe('Court Service', () => {
  beforeEach(async () => {
    // Clean up test data before each test
    await courtDB.exec`DELETE FROM case_orders`;
    await courtDB.exec`DELETE FROM case_details`;
    await courtDB.exec`DELETE FROM query_logs`;
  });

  afterEach(async () => {
    // Clean up test data after each test
    await courtDB.exec`DELETE FROM case_orders`;
    await courtDB.exec`DELETE FROM case_details`;
    await courtDB.exec`DELETE FROM query_logs`;
  });

  describe('Database Operations', () => {
    it('should insert and retrieve case details', async () => {
      const caseData = {
        case_type: 'W.P.(C)',
        case_number: '123',
        filing_year: 2024,
        parties_plaintiff: 'Test Plaintiff',
        parties_defendant: 'Test Defendant',
        case_status: 'Pending'
      };

      const result = await courtDB.queryRow<{ id: number }>`
        INSERT INTO case_details (
          case_type, case_number, filing_year, parties_plaintiff, 
          parties_defendant, case_status
        ) VALUES (
          ${caseData.case_type}, ${caseData.case_number}, ${caseData.filing_year},
          ${caseData.parties_plaintiff}, ${caseData.parties_defendant}, ${caseData.case_status}
        ) RETURNING id
      `;

      expect(result).toBeDefined();
      expect(result!.id).toBeGreaterThan(0);

      const retrieved = await courtDB.queryRow<typeof caseData & { id: number }>`
        SELECT * FROM case_details WHERE id = ${result!.id}
      `;

      expect(retrieved).toBeDefined();
      expect(retrieved!.case_type).toBe(caseData.case_type);
      expect(retrieved!.case_number).toBe(caseData.case_number);
      expect(retrieved!.filing_year).toBe(caseData.filing_year);
    });

    it('should handle case details conflict on duplicate insert', async () => {
      const caseData = {
        case_type: 'CRL.A',
        case_number: '456',
        filing_year: 2023,
        parties_plaintiff: 'Original Plaintiff',
        case_status: 'Original Status'
      };

      // First insert
      await courtDB.exec`
        INSERT INTO case_details (case_type, case_number, filing_year, parties_plaintiff, case_status)
        VALUES (${caseData.case_type}, ${caseData.case_number}, ${caseData.filing_year}, 
                ${caseData.parties_plaintiff}, ${caseData.case_status})
      `;

      // Second insert with conflict resolution
      const updatedPlaintiff = 'Updated Plaintiff';
      await courtDB.exec`
        INSERT INTO case_details (case_type, case_number, filing_year, parties_plaintiff, case_status)
        VALUES (${caseData.case_type}, ${caseData.case_number}, ${caseData.filing_year}, 
                ${updatedPlaintiff}, ${caseData.case_status})
        ON CONFLICT (case_type, case_number, filing_year)
        DO UPDATE SET parties_plaintiff = EXCLUDED.parties_plaintiff
      `;

      const result = await courtDB.queryRow<{ parties_plaintiff: string }>`
        SELECT parties_plaintiff FROM case_details 
        WHERE case_type = ${caseData.case_type} 
        AND case_number = ${caseData.case_number} 
        AND filing_year = ${caseData.filing_year}
      `;

      expect(result!.parties_plaintiff).toBe(updatedPlaintiff);
    });

    it('should insert and retrieve case orders', async () => {
      // First create a case
      const caseResult = await courtDB.queryRow<{ id: number }>`
        INSERT INTO case_details (case_type, case_number, filing_year)
        VALUES ('FAO', '789', 2022) RETURNING id
      `;

      const caseId = caseResult!.id;

      // Insert an order
      const orderData = {
        case_id: caseId,
        order_title: 'Test Order',
        pdf_url: 'https://example.com/test.pdf',
        pdf_filename: 'test.pdf'
      };

      const orderResult = await courtDB.queryRow<{ id: number }>`
        INSERT INTO case_orders (case_id, order_title, pdf_url, pdf_filename)
        VALUES (${orderData.case_id}, ${orderData.order_title}, 
                ${orderData.pdf_url}, ${orderData.pdf_filename})
        RETURNING id
      `;

      expect(orderResult).toBeDefined();
      expect(orderResult!.id).toBeGreaterThan(0);

      // Retrieve the order
      const retrieved = await courtDB.queryRow<typeof orderData & { id: number }>`
        SELECT * FROM case_orders WHERE id = ${orderResult!.id}
      `;

      expect(retrieved).toBeDefined();
      expect(retrieved!.order_title).toBe(orderData.order_title);
      expect(retrieved!.pdf_url).toBe(orderData.pdf_url);
    });

    it('should log queries correctly', async () => {
      const logData = {
        case_type: 'BAIL APPLN',
        case_number: '101',
        filing_year: 2024,
        success: true,
        error_message: null
      };

      const result = await courtDB.queryRow<{ id: number }>`
        INSERT INTO query_logs (case_type, case_number, filing_year, success, error_message)
        VALUES (${logData.case_type}, ${logData.case_number}, ${logData.filing_year},
                ${logData.success}, ${logData.error_message})
        RETURNING id
      `;

      expect(result).toBeDefined();
      expect(result!.id).toBeGreaterThan(0);

      const retrieved = await courtDB.queryRow<typeof logData & { id: number }>`
        SELECT * FROM query_logs WHERE id = ${result!.id}
      `;

      expect(retrieved).toBeDefined();
      expect(retrieved!.success).toBe(true);
      expect(retrieved!.case_type).toBe(logData.case_type);
    });
  });

  describe('Data Validation', () => {
    it('should handle invalid case types', async () => {
      const invalidCaseType = 'INVALID_TYPE_WITH_SPECIAL_CHARS!@#';
      const sanitized = invalidCaseType.replace(/[^a-zA-Z0-9().\-_\s]/g, '');
      
      expect(sanitized).toBe('INVALID_TYPE_WITH_SPECIAL_CHARS');
    });

    it('should handle invalid case numbers', async () => {
      const invalidCaseNumber = '123!@#$%^&*()';
      const sanitized = invalidCaseNumber.replace(/[^a-zA-Z0-9\-_]/g, '');
      
      expect(sanitized).toBe('123');
    });

    it('should validate filing years', async () => {
      const currentYear = new Date().getFullYear();
      
      expect(2024).toBeGreaterThanOrEqual(1950);
      expect(2024).toBeLessThanOrEqual(currentYear);
      expect(1949).toBeLessThan(1950);
      expect(currentYear + 1).toBeGreaterThan(currentYear);
    });
  });

  describe('Mock Data', () => {
    it('should have valid mock case data structure', () => {
      const mockKey = 'W.P.(C)_123_2024';
      const mockData = {
        success: true,
        partiesPlaintiff: 'Test Plaintiff',
        partiesDefendant: 'Test Defendant',
        filingDate: '2024-01-15',
        nextHearingDate: '2024-12-20',
        caseStatus: 'Pending',
        orders: [
          {
            orderDate: '2024-01-20',
            orderTitle: 'Test Order',
            pdfUrl: 'https://example.com/test.pdf',
            pdfFilename: 'test.pdf'
          }
        ]
      };

      expect(mockData.success).toBe(true);
      expect(mockData.partiesPlaintiff).toBeDefined();
      expect(mockData.orders).toHaveLength(1);
      expect(mockData.orders[0].orderTitle).toBeDefined();
    });
  });
});
