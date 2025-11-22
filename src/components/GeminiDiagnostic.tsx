import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { CheckCircle2, XCircle, Loader2, AlertCircle } from "lucide-react";
import { projectId, publicAnonKey } from "../utils/supabase/info";

export function GeminiDiagnostic() {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const runDiagnostic = async () => {
    setTesting(true);
    setError(null);
    setResults(null);

    try {
      // Check if user is logged in
      const token = localStorage.getItem("prevonco_access_token");
      
      if (!token) {
        setError("No access token found. Please log in first.");
        setTesting(false);
        return;
      }

      // Test the /test-gemini endpoint
      console.log("🔍 Testing Gemini API connection...");
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a6c39d20/test-gemini`,
        {
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );

      const data = await response.json();
      console.log("Gemini test response:", data);
      
      setResults(data);
    } catch (err: any) {
      console.error("Diagnostic error:", err);
      setError(err.message || "Unknown error occurred");
    } finally {
      setTesting(false);
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-blue-600" />
          Gemini API Diagnostic
        </CardTitle>
        <CardDescription>
          Test your Gemini API connection and troubleshoot issues
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          onClick={runDiagnostic}
          disabled={testing}
          className="w-full"
        >
          {testing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Testing Connection...
            </>
          ) : (
            "Run Diagnostic Test"
          )}
        </Button>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start gap-2">
              <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-900">Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {results && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {results.status === "success" ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-900">Connection Successful</span>
                  <Badge variant="outline" className="ml-auto bg-green-50 text-green-700 border-green-200">
                    Status: {results.statusCode}
                  </Badge>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-red-600" />
                  <span className="font-medium text-red-900">Connection Failed</span>
                  <Badge variant="outline" className="ml-auto bg-red-50 text-red-700 border-red-200">
                    Status: {results.statusCode}
                  </Badge>
                </>
              )}
            </div>

            <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">API Key Length:</span>
                <span className="font-mono">{results.keyLength || "N/A"}</span>
              </div>

              {results.message && (
                <div className="pt-2 border-t border-gray-200">
                  <span className="text-gray-600">Message:</span>
                  <p className="text-red-700 mt-1">{results.message}</p>
                </div>
              )}

              {results.response && (
                <div className="pt-2 border-t border-gray-200">
                  <span className="text-gray-600">API Response:</span>
                  <pre className="bg-white p-2 rounded border border-gray-200 mt-1 text-xs overflow-x-auto">
                    {results.response}
                  </pre>
                </div>
              )}
            </div>

            {results.status === "error" && (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-900">
                  <span className="font-medium">Troubleshooting Tips:</span>
                </p>
                <ul className="text-sm text-yellow-800 mt-2 space-y-1 list-disc list-inside">
                  <li>Check that GEMINI_API_KEY is set in Supabase Edge Functions secrets</li>
                  <li>Verify your Gemini API key is valid at <a href="https://aistudio.google.com/apikey" className="underline" target="_blank" rel="noopener noreferrer">AI Studio</a></li>
                  <li>Ensure you've enabled the Gemini API in your Google Cloud project</li>
                  <li>Check that you haven't exceeded API rate limits or quotas</li>
                  <li>Try redeploying the Supabase Edge Function</li>
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            <span className="font-medium">Current Configuration:</span>
          </p>
          <div className="text-sm text-blue-800 mt-2 space-y-1">
            <div className="flex justify-between">
              <span>Project ID:</span>
              <code className="font-mono bg-white px-2 py-0.5 rounded">{projectId}</code>
            </div>
            <div className="flex justify-between">
              <span>User Logged In:</span>
              <code className="font-mono bg-white px-2 py-0.5 rounded">
                {localStorage.getItem("prevonco_access_token") ? "Yes" : "No"}
              </code>
            </div>
            <div className="flex justify-between">
              <span>API Endpoint:</span>
              <code className="font-mono bg-white px-2 py-0.5 rounded text-xs">
                /functions/v1/make-server-a6c39d20/chat
              </code>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
