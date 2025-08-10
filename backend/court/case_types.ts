import { api } from "encore.dev/api";
import type { CaseTypesResponse } from "./types";

// Returns available case types for Delhi High Court
export const getCaseTypes = api<void, CaseTypesResponse>(
  { expose: true, method: "GET", path: "/court/case-types" },
  async () => {
    // Common case types in Delhi High Court
    const caseTypes = [
      "CRL.A", // Criminal Appeal
      "CRL.REV.P", // Criminal Revision Petition
      "CRL.M.C", // Criminal Miscellaneous Case
      "W.P.(C)", // Writ Petition (Civil)
      "W.P.(CRL)", // Writ Petition (Criminal)
      "LPA", // Letters Patent Appeal
      "FAO", // First Appeal from Order
      "RFA", // Regular First Appeal
      "CS(OS)", // Civil Suit (Original Side)
      "CS(COMM)", // Commercial Suit
      "ARB.P", // Arbitration Petition
      "CONT.CAS", // Contempt Case
      "MAT.APP", // Matrimonial Appeal
      "CRL.L.P", // Criminal Leave Petition
      "BAIL APPLN", // Bail Application
      "CRL.O.P" // Criminal Original Petition
    ];

    return { caseTypes };
  }
);
