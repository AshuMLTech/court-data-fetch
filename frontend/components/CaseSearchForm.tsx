import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Loader2, Info } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface CaseSearchFormProps {
  caseTypes: string[];
  onSearch: (caseType: string, caseNumber: string, filingYear: number) => void;
  isLoading: boolean;
}

export default function CaseSearchForm({ caseTypes, onSearch, isLoading }: CaseSearchFormProps) {
  const [caseType, setCaseType] = useState("");
  const [caseNumber, setCaseNumber] = useState("");
  const [filingYear, setFilingYear] = useState("");
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!caseType || !caseNumber || !filingYear) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const year = parseInt(filingYear);
    if (isNaN(year) || year < 1950 || year > new Date().getFullYear()) {
      toast({
        title: "Invalid Year",
        description: "Please enter a valid filing year.",
        variant: "destructive",
      });
      return;
    }

    // Validate case number (basic validation)
    if (caseNumber.trim().length === 0) {
      toast({
        title: "Invalid Case Number",
        description: "Please enter a valid case number.",
        variant: "destructive",
      });
      return;
    }

    onSearch(caseType, caseNumber.trim(), year);
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1949 }, (_, i) => currentYear - i);

  const handleQuickFill = (type: string, number: string, year: string) => {
    setCaseType(type);
    setCaseNumber(number);
    setFilingYear(year);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Search className="h-5 w-5" />
          <span>Case Search</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="caseType">Case Type *</Label>
              <Select value={caseType} onValueChange={setCaseType} disabled={isLoading}>
                <SelectTrigger>
                  <SelectValue placeholder="Select case type" />
                </SelectTrigger>
                <SelectContent>
                  {caseTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="caseNumber">Case Number *</Label>
              <Input
                id="caseNumber"
                type="text"
                placeholder="e.g., 123"
                value={caseNumber}
                onChange={(e) => setCaseNumber(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="filingYear">Filing Year *</Label>
              <Select value={filingYear} onValueChange={setFilingYear} disabled={isLoading}>
                <SelectTrigger>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-center">
            <Button type="submit" disabled={isLoading} className="w-full md:w-auto">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Search Case
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Quick Test Cases */}
        <div className="mt-6 p-4 bg-green-50 rounded-lg">
          <h3 className="font-medium text-green-900 mb-3 flex items-center">
            <Info className="h-4 w-4 mr-2" />
            Quick Test Cases (Click to fill):
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleQuickFill("W.P.(C)", "123", "2024")}
              disabled={isLoading}
              className="text-left justify-start"
            >
              W.P.(C) 123/2024
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleQuickFill("CRL.A", "456", "2023")}
              disabled={isLoading}
              className="text-left justify-start"
            >
              CRL.A 456/2023
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleQuickFill("FAO", "789", "2022")}
              disabled={isLoading}
              className="text-left justify-start"
            >
              FAO 789/2022
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleQuickFill("BAIL APPLN", "101", "2024")}
              disabled={isLoading}
              className="text-left justify-start"
            >
              BAIL APPLN 101/2024
            </Button>
          </div>
        </div>

        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-medium text-blue-900 mb-2">Search Tips:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Enter the exact case number without any prefixes</li>
            <li>• Select the correct case type from the dropdown</li>
            <li>• Ensure the filing year is accurate</li>
            <li>• Use the quick test cases above for demonstration</li>
            <li>• Data includes both mock test cases and real court data</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
