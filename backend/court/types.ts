export interface CaseSearchRequest {
  caseType: string;
  caseNumber: string;
  filingYear: number;
}

export interface CaseDetails {
  id: number;
  caseType: string;
  caseNumber: string;
  filingYear: number;
  partiesPlaintiff?: string;
  partiesDefendant?: string;
  filingDate?: string;
  nextHearingDate?: string;
  caseStatus?: string;
  lastUpdated: string;
}

export interface CaseOrder {
  id: number;
  caseId: number;
  orderDate?: string;
  orderTitle?: string;
  pdfUrl?: string;
  pdfFilename?: string;
  createdAt: string;
}

export interface CaseSearchResponse {
  success: boolean;
  caseDetails?: CaseDetails;
  orders: CaseOrder[];
  message?: string;
}

export interface QueryLog {
  id: number;
  caseType: string;
  caseNumber: string;
  filingYear: number;
  queryTimestamp: string;
  success: boolean;
  errorMessage?: string;
}

export interface QueryLogsResponse {
  logs: QueryLog[];
}

export interface CaseTypesResponse {
  caseTypes: string[];
}
