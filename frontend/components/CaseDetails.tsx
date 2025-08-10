import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  FileText, 
  Calendar, 
  Users, 
  Download, 
  AlertCircle, 
  CheckCircle,
  ExternalLink,
  Loader2 
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useState } from "react";
import type { CaseSearchResponse } from "~backend/court/types";

interface CaseDetailsProps {
  result: CaseSearchResponse;
}

export default function CaseDetails({ result }: CaseDetailsProps) {
  const { toast } = useToast();
  const [downloadingPdfs, setDownloadingPdfs] = useState<Set<string>>(new Set());

  if (!result.success) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {result.message || "Failed to fetch case details"}
        </AlertDescription>
      </Alert>
    );
  }

  const { caseDetails, orders } = result;

  if (!caseDetails) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          No case details found
        </AlertDescription>
      </Alert>
    );
  }

  const handleDownloadPdf = async (pdfUrl: string, filename: string, orderId: string) => {
    setDownloadingPdfs(prev => new Set(prev).add(orderId));
    
    try {
      toast({
        title: "Downloading PDF",
        description: "Fetching document from court website...",
      });

      console.log(`Attempting to download PDF: ${pdfUrl}`);

      // First, try to fetch the PDF to check if it's accessible
      const response = await fetch(pdfUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/pdf,*/*',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Referer': 'https://delhihighcourt.nic.in/',
        },
        mode: 'cors',
      });

      if (response.ok) {
        const contentType = response.headers.get('content-type');
        console.log(`Response content type: ${contentType}`);

        // Check if it's actually a PDF
        if (contentType && contentType.includes('application/pdf')) {
          // It's a real PDF, download it
          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
          
          const downloadLink = document.createElement('a');
          downloadLink.href = url;
          downloadLink.download = filename;
          downloadLink.style.display = 'none';
          document.body.appendChild(downloadLink);
          downloadLink.click();
          document.body.removeChild(downloadLink);
          
          // Clean up the blob URL
          window.URL.revokeObjectURL(url);

          toast({
            title: "Download Complete",
            description: `${filename} has been downloaded successfully from Delhi High Court.`,
          });
        } else if (contentType && contentType.includes('text/html')) {
          // It's an HTML page, might be a document viewer or error page
          const htmlContent = await response.text();
          
          // Check if it's an error page
          if (htmlContent.toLowerCase().includes('error') || 
              htmlContent.toLowerCase().includes('not found') ||
              htmlContent.toLowerCase().includes('access denied')) {
            throw new Error('Document not accessible or has been removed');
          }
          
          // Check if it contains a direct PDF link
          const pdfLinkMatch = htmlContent.match(/href="([^"]*\.pdf[^"]*)"/i);
          if (pdfLinkMatch) {
            const directPdfUrl = pdfLinkMatch[1].startsWith('http') 
              ? pdfLinkMatch[1] 
              : `https://delhihighcourt.nic.in${pdfLinkMatch[1]}`;
            
            // Recursively try to download the direct PDF
            return handleDownloadPdf(directPdfUrl, filename, orderId);
          }
          
          // If it's a viewer page, open it in a new tab
          window.open(pdfUrl, '_blank', 'noopener,noreferrer');
          toast({
            title: "Document Viewer Opened",
            description: "The document viewer has been opened in a new tab. You can download the PDF from there.",
          });
        } else {
          // Unknown content type, try to download anyway
          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
          
          const downloadLink = document.createElement('a');
          downloadLink.href = url;
          downloadLink.download = filename;
          downloadLink.style.display = 'none';
          document.body.appendChild(downloadLink);
          downloadLink.click();
          document.body.removeChild(downloadLink);
          
          window.URL.revokeObjectURL(url);

          toast({
            title: "Download Attempted",
            description: `File downloaded. Please check if it's a valid PDF document.`,
          });
        }
      } else {
        console.error(`HTTP ${response.status}: ${response.statusText}`);
        
        // If direct download fails, try opening in new tab
        window.open(pdfUrl, '_blank', 'noopener,noreferrer');
        
        toast({
          title: "Direct Download Failed",
          description: `HTTP ${response.status}. Document opened in new tab instead.`,
          variant: "destructive",
        });
      }

    } catch (error) {
      console.error("Download error:", error);
      
      // Final fallback: try to open the URL in a new tab
      try {
        window.open(pdfUrl, '_blank', 'noopener,noreferrer');
        toast({
          title: "Download Error - Link Opened",
          description: "Unable to download directly. Link opened in new tab.",
          variant: "destructive",
        });
      } catch (openError) {
        console.error("Failed to open URL:", openError);
        toast({
          title: "Download Failed",
          description: "Unable to download or open the document. The link may be invalid or the document may have been removed.",
          variant: "destructive",
        });
      }
    } finally {
      setDownloadingPdfs(prev => {
        const newSet = new Set(prev);
        newSet.delete(orderId);
        return newSet;
      });
    }
  };

  const handleViewPdf = async (pdfUrl: string, filename: string) => {
    try {
      console.log(`Opening PDF viewer: ${pdfUrl}`);
      
      // For viewing, we'll open in a new tab with proper headers
      const newWindow = window.open('', '_blank', 'noopener,noreferrer');
      
      if (newWindow) {
        // Create a simple viewer page
        newWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>${filename} - Delhi High Court Document</title>
            <style>
              body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
              .header { background: #f5f5f5; padding: 10px; margin-bottom: 20px; border-radius: 5px; }
              .error { color: red; padding: 20px; }
              iframe { width: 100%; height: 80vh; border: 1px solid #ccc; }
            </style>
          </head>
          <body>
            <div class="header">
              <h3>${filename}</h3>
              <p>Source: Delhi High Court Official Website</p>
              <p>URL: ${pdfUrl}</p>
              <button onclick="window.open('${pdfUrl}', '_blank')">Open Direct Link</button>
            </div>
            <iframe src="${pdfUrl}" type="application/pdf">
              <div class="error">
                <p>Unable to display PDF in browser.</p>
                <p><a href="${pdfUrl}" target="_blank">Click here to open the document directly</a></p>
              </div>
            </iframe>
          </body>
          </html>
        `);
        newWindow.document.close();
      } else {
        // Popup blocked, use direct link
        window.location.href = pdfUrl;
      }
      
      toast({
        title: "PDF Viewer Opened",
        description: "Document viewer opened in a new tab.",
      });
    } catch (error) {
      console.error("View error:", error);
      
      // Fallback to direct link
      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
      
      toast({
        title: "Viewer Error",
        description: "Unable to open viewer. Direct link opened instead.",
        variant: "destructive",
      });
    }
  };

  const isRealCourtData = orders.some(order => 
    order.pdfUrl && (
      order.pdfUrl.includes('delhihighcourt.nic.in') ||
      order.pdfUrl.includes('nic.in')
    )
  );

  return (
    <div className="space-y-6">
      <Alert>
        <CheckCircle className="h-4 w-4" />
        <AlertDescription>
          {isRealCourtData 
            ? "Case details and documents retrieved successfully from Delhi High Court official website"
            : "Case details retrieved successfully (using test data for demonstration)"
          }
        </AlertDescription>
      </Alert>

      {/* Case Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Case Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-medium text-gray-700 mb-1">Case Number</h3>
              <p className="text-lg font-mono">
                {caseDetails.caseType} {caseDetails.caseNumber}/{caseDetails.filingYear}
              </p>
            </div>
            
            {caseDetails.caseStatus && (
              <div>
                <h3 className="font-medium text-gray-700 mb-1">Status</h3>
                <Badge variant="outline">{caseDetails.caseStatus}</Badge>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {caseDetails.filingDate && (
              <div>
                <h3 className="font-medium text-gray-700 mb-1">Filing Date</h3>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span>{new Date(caseDetails.filingDate).toLocaleDateString()}</span>
                </div>
              </div>
            )}

            {caseDetails.nextHearingDate && (
              <div>
                <h3 className="font-medium text-gray-700 mb-1">Next Hearing</h3>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span>{new Date(caseDetails.nextHearingDate).toLocaleDateString()}</span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Parties Information */}
      {(caseDetails.partiesPlaintiff || caseDetails.partiesDefendant) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Parties</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {caseDetails.partiesPlaintiff && (
              <div>
                <h3 className="font-medium text-gray-700 mb-1">Petitioner/Plaintiff</h3>
                <p className="text-gray-900">{caseDetails.partiesPlaintiff}</p>
              </div>
            )}

            {caseDetails.partiesDefendant && (
              <div>
                <h3 className="font-medium text-gray-700 mb-1">Respondent/Defendant</h3>
                <p className="text-gray-900">{caseDetails.partiesDefendant}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Orders and Judgments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Orders & Judgments</span>
            {isRealCourtData && (
              <Badge variant="default" className="ml-2">
                Live Court Data
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No orders or judgments found for this case</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const orderId = `${order.id}`;
                const isDownloading = downloadingPdfs.has(orderId);
                const isCourtDocument = order.pdfUrl && (
                  order.pdfUrl.includes('delhihighcourt.nic.in') ||
                  order.pdfUrl.includes('nic.in')
                );

                return (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium text-gray-900">
                          {order.orderTitle || "Court Order"}
                        </h4>
                        {isCourtDocument && (
                          <Badge variant="secondary" className="text-xs">
                            Official Document
                          </Badge>
                        )}
                      </div>
                      {order.orderDate && (
                        <p className="text-sm text-gray-600 mt-1">
                          Date: {new Date(order.orderDate).toLocaleDateString()}
                        </p>
                      )}
                      {order.pdfFilename && (
                        <p className="text-sm text-gray-500 mt-1">
                          File: {order.pdfFilename}
                        </p>
                      )}
                      {order.pdfUrl && (
                        <p className="text-xs text-gray-400 mt-1 truncate max-w-md">
                          Source: {order.pdfUrl}
                        </p>
                      )}
                    </div>
                    
                    {order.pdfUrl && (
                      <div className="flex space-x-2 ml-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewPdf(order.pdfUrl!, order.pdfFilename || 'order.pdf')}
                          disabled={isDownloading}
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          View
                        </Button>
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleDownloadPdf(order.pdfUrl!, order.pdfFilename || 'order.pdf', orderId)}
                          disabled={isDownloading}
                        >
                          {isDownloading ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Downloading...
                            </>
                          ) : (
                            <>
                              <Download className="h-4 w-4 mr-2" />
                              Download
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Data Source Information */}
      <div className="text-sm text-gray-500 text-center space-y-2">
        <p>Last updated: {new Date(caseDetails.lastUpdated).toLocaleString()}</p>
        {isRealCourtData ? (
          <p className="text-green-600 font-medium">
            ✓ Documents sourced from Delhi High Court official website (delhihighcourt.nic.in)
          </p>
        ) : (
          <p className="text-blue-600">
            ℹ Using demonstration data. Try searching for real cases to access live court documents.
          </p>
        )}
      </div>
    </div>
  );
}
