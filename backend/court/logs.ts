import { api } from "encore.dev/api";
import { courtDB } from "./db";
import type { QueryLogsResponse } from "./types";

// Retrieves query logs for debugging and monitoring
export const getQueryLogs = api<void, QueryLogsResponse>(
  { expose: true, method: "GET", path: "/court/logs" },
  async () => {
    const logs = await courtDB.queryAll<{
      id: number;
      case_type: string;
      case_number: string;
      filing_year: number;
      query_timestamp: string;
      success: boolean;
      error_message: string | null;
    }>`
      SELECT id, case_type, case_number, filing_year, query_timestamp, success, error_message
      FROM query_logs
      ORDER BY query_timestamp DESC
      LIMIT 100
    `;

    return {
      logs: logs.map(log => ({
        id: log.id,
        caseType: log.case_type,
        caseNumber: log.case_number,
        filingYear: log.filing_year,
        queryTimestamp: log.query_timestamp,
        success: log.success,
        errorMessage: log.error_message || undefined
      }))
    };
  }
);
