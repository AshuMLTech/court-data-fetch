import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Clock, Search } from "lucide-react";
import backend from "~backend/client";

export default function Dashboard() {
  const { data: logsData, isLoading } = useQuery({
    queryKey: ["queryLogs"],
    queryFn: () => backend.court.getQueryLogs(),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const logs = logsData?.logs || [];
  const successfulQueries = logs.filter(log => log.success).length;
  const failedQueries = logs.filter(log => !log.success).length;

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Query Dashboard</h1>
        <p className="text-lg text-gray-600">
          Monitor case search queries and system performance
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Queries</CardTitle>
            <Search className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{logs.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Successful</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{successfulQueries}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{failedQueries}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {logs.length > 0 ? Math.round((successfulQueries / logs.length) * 100) : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Query Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Query Logs</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No queries found. Start by searching for a case.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Timestamp</th>
                    <th className="text-left py-2">Case Type</th>
                    <th className="text-left py-2">Case Number</th>
                    <th className="text-left py-2">Filing Year</th>
                    <th className="text-left py-2">Status</th>
                    <th className="text-left py-2">Error</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id} className="border-b hover:bg-gray-50">
                      <td className="py-2">
                        {new Date(log.queryTimestamp).toLocaleString()}
                      </td>
                      <td className="py-2 font-mono">{log.caseType}</td>
                      <td className="py-2 font-mono">{log.caseNumber}</td>
                      <td className="py-2">{log.filingYear}</td>
                      <td className="py-2">
                        <Badge
                          variant={log.success ? "default" : "destructive"}
                          className={log.success ? "bg-green-100 text-green-800" : ""}
                        >
                          {log.success ? "Success" : "Failed"}
                        </Badge>
                      </td>
                      <td className="py-2 text-red-600 text-xs max-w-xs truncate">
                        {log.errorMessage || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
