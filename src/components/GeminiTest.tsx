import { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

export function GeminiTest() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testGemini = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID || window.location.hostname.split('.')[0]}.supabase.co/functions/v1/make-server-a6c39d20/test-gemini`,
        {
          method: "GET",
        }
      );
      
      const data = await response.json();
      setResult(data);
      console.log("Gemini test result:", data);
    } catch (error) {
      setResult({ error: String(error) });
      console.error("Error testing Gemini:", error);
    }
    setLoading(false);
  };

  return (
    <Card className="p-6 m-4">
      <h2 className="mb-4">Gemini API Test</h2>
      <Button onClick={testGemini} disabled={loading}>
        {loading ? "Testing..." : "Test Gemini API"}
      </Button>
      
      {result && (
        <pre className="mt-4 p-4 bg-gray-100 rounded text-xs overflow-auto max-h-96">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Card>
  );
}
