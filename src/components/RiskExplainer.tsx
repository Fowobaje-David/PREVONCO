import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { AlertTriangle, Info } from "lucide-react";
import type { RiskResult } from "../utils/riskEngine";

interface RiskExplainerProps {
  riskResult: RiskResult;
}

export function RiskExplainer({ riskResult }: RiskExplainerProps) {
  // Transform SHAP values for visualization
  const shapData = Object.entries(riskResult.shapValues)
    .map(([factor, value]) => ({
      factor,
      value: value * 100,
      absValue: Math.abs(value * 100),
    }))
    .sort((a, b) => b.absValue - a.absValue);

  return (
    <div className="space-y-6">
      {/* Explainability Header */}
      <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="w-5 h-5 text-blue-600" />
            Why This Risk Score?
          </CardTitle>
          <CardDescription>
            SHAP (SHapley Additive exPlanations) analysis shows how each factor contributes to your
            cancer risk prediction
          </CardDescription>
        </CardHeader>
      </Card>

      {/* SHAP Waterfall Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Risk Factor Impact Analysis</CardTitle>
          <CardDescription>
            Positive values increase risk, negative values decrease risk
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={shapData} layout="vertical" margin={{ left: 100, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tickFormatter={(value) => `${value > 0 ? '+' : ''}${value.toFixed(1)}%`} />
                <YAxis dataKey="factor" type="category" tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value: number) => [`${value > 0 ? '+' : ''}${value.toFixed(2)}%`, "Impact"]}
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #E2E8F0",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {shapData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.value > 0 ? "#EF4444" : "#10B981"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span className="text-sm text-red-900">Risk-Increasing Factors</span>
              </div>
              <ul className="space-y-1 text-xs text-red-700">
                {shapData
                  .filter((d) => d.value > 0)
                  .slice(0, 5)
                  .map((d, i) => (
                    <li key={i}>
                      • {d.factor}: +{d.value.toFixed(1)}%
                    </li>
                  ))}
              </ul>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-900">Risk-Reducing Factors</span>
              </div>
              <ul className="space-y-1 text-xs text-green-700">
                {shapData
                  .filter((d) => d.value < 0)
                  .slice(0, 5)
                  .map((d, i) => (
                    <li key={i}>
                      • {d.factor}: {d.value.toFixed(1)}%
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Model Information */}
      <Card>
        <CardHeader>
          <CardTitle>About This Assessment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2 text-sm">
            <p>
              <strong>Model Architecture:</strong> Ensemble of Gradient Boosting + Deep Neural
              Network
            </p>
            <p>
              <strong>Training Data:</strong> Based on research from NIH, WHO, and UK Biobank
              epidemiological studies
            </p>
            <p>
              <strong>Explainability:</strong> SHAP values quantify each feature's contribution to
              the prediction
            </p>
            <p>
              <strong>Accuracy:</strong> This is a risk prediction model, not a diagnostic tool.
              Always consult healthcare professionals for medical advice.
            </p>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-yellow-900">
                <p>
                  <strong>Important Disclaimer:</strong> Prevonco provides risk assessment and
                  prevention guidance only. It does not diagnose cancer or replace professional
                  medical care. If you have concerns about your health, please consult a qualified
                  healthcare provider.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
