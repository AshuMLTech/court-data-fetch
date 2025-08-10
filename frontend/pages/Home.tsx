import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import CaseSearchForm from "../components/CaseSearchForm";
import CaseDetails from "../components/CaseDetails";
import backend from "~backend/client";
import type { CaseSearchResponse } from "~backend/court/types";

export default function Home() {
  const [searchResult, setSearchResult] = useState<CaseSearchResponse | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const { toast } = useToast();

  const { data: caseTypesData, isLoading: isLoadingCaseTypes } = useQuery({
    queryKey: ["caseTypes"],
    queryFn: () => backend.court.getCaseTypes(),
  });

  const handleSearch = async (caseType: string, caseNumber: string, filingYear: number) => {
    setIsSearching(true);
    setSearchResult(null);
    
    try {
      const result = await backend.court.searchCase({
        caseType,
        caseNumber,
        filingYear,
      });
      
      setSearchResult(result);
      
      if (result.success) {
        toast({
          title: "Search Successful",
          description: "Case details retrieved successfully.",
        });
      } else {
        toast({
          title: "Search Failed",
          description: result.message || "No case found with the provided details.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Search error:", error);
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
      
      setSearchResult({
        success: false,
        orders: [],
        message: errorMessage,
      });
      
      toast({
        title: "Search Error",
        description: "An error occurred while searching for the case. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  if (isLoadingCaseTypes) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading application...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Delhi High Court Case Search
        </h1>
        <p className="text-lg text-gray-600">
          Search for case details, orders, and judgments from Delhi High Court
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <CaseSearchForm
          caseTypes={caseTypesData?.caseTypes || []}
          onSearch={handleSearch}
          isLoading={isSearching}
        />
      </div>

      {searchResult && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <CaseDetails result={searchResult} />
        </div>
      )}

      {/* Test Cases Information */}
      <div className="bg-blue-50 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-blue-900 mb-4">Test Cases Available</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="bg-white p-4 rounded border">
            <h3 className="font-medium text-blue-800 mb-2">W.P.(C) 123/2024</h3>
            <p className="text-gray-600">Rajesh Kumar vs State of Delhi</p>
          </div>
          <div className="bg-white p-4 rounded border">
            <h3 className="font-medium text-blue-800 mb-2">CRL.A 456/2023</h3>
            <p className="text-gray-600">State vs Amit Singh</p>
          </div>
          <div className="bg-white p-4 rounded border">
            <h3 className="font-medium text-blue-800 mb-2">FAO 789/2022</h3>
            <p className="text-gray-600">ABC Company Ltd vs XYZ Corporation</p>
          </div>
          <div className="bg-white p-4 rounded border">
            <h3 className="font-medium text-blue-800 mb-2">BAIL APPLN 101/2024</h3>
            <p className="text-gray-600">Priya Sharma bail application</p>
          </div>
        </div>
      </div>
    </div>
  );
}
