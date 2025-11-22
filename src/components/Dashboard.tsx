import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Progress } from "./ui/progress";
import { Badge } from "./ui/badge";
import {
  Activity,
  TrendingDown,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Lightbulb,
} from "lucide-react";
import type { RiskResult } from "../utils/riskEngine";

interface DashboardProps {
  riskResult: RiskResult;
  userName?: string;
}

export function Dashboard({ riskResult, userName = "there" }: DashboardProps) {
  const riskPercentage = riskResult.cancerRiskIndex * 100;

  const getRiskColor = () => {
    switch (riskResult.riskCategory) {
      case "Low":
        return "text-green-600";
      case "Moderate":
        return "text-yellow-600";
      case "High":
        return "text-orange-600";
      case "Very High":
        return "text-red-600";
    }
  };

  const getRiskBadgeVariant = (): "default" | "secondary" | "destructive" => {
    switch (riskResult.riskCategory) {
      case "Low":
        return "default";
      case "Moderate":
        return "secondary";
      default:
        return "destructive";
    }
  };

  const getGaugeColor = () => {
    switch (riskResult.riskCategory) {
      case "Low":
        return "bg-green-500";
      case "Moderate":
        return "bg-yellow-500";
      case "High":
        return "bg-orange-500";
      case "Very High":
        return "bg-red-500";
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl p-6 shadow-lg">
        <h2>Welcome back, {userName}!</h2>
        <p className="opacity-90 mt-1">
          Here's your personalized cancer risk assessment and daily recommendations.
        </p>
      </div>

      {/* Cancer Risk Index */}
      <Card className="border-2 border-blue-100 shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                Cancer Risk Index (CRI)
              </CardTitle>
              <CardDescription>
                Your personalized risk assessment based on lifestyle and health factors
              </CardDescription>
            </div>
            <Badge variant={getRiskBadgeVariant()} className="text-sm px-3 py-1">
              {riskResult.riskCategory} Risk
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center mb-6">
            <div className="relative w-48 h-48">
              {/* Circular gauge */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background circle */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="8"
                />
                {/* Progress circle */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeDasharray={`${riskPercentage * 2.51} 251.2`}
                  className={
                    riskResult.riskCategory === "Low"
                      ? "text-green-500"
                      : riskResult.riskCategory === "Moderate"
                      ? "text-yellow-500"
                      : riskResult.riskCategory === "High"
                      ? "text-orange-500"
                      : "text-red-500"
                  }
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-4xl ${getRiskColor()}`}>
                  {riskPercentage.toFixed(0)}
                </span>
                <span className="text-sm text-muted-foreground">Risk Score</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-900">Protective Factors</span>
              </div>
              <p className="text-xs text-green-700">
                {riskResult.keyDrivers.filter((d) => d.direction === "positive").length} factors
                reducing your risk
              </p>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 border border-orange-200">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-orange-600" />
                <span className="text-sm text-orange-900">Risk Factors</span>
              </div>
              <p className="text-xs text-orange-700">
                {riskResult.keyDrivers.filter((d) => d.direction === "negative").length} factors
                increasing your risk
              </p>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-blue-900">Recommendations</span>
              </div>
              <p className="text-xs text-blue-700">
                {riskResult.recommendations.length} personalized actions
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Risk Drivers */}
      <Card>
        <CardHeader>
          <CardTitle>Key Risk Drivers</CardTitle>
          <CardDescription>
            Top factors influencing your cancer risk (based on SHAP analysis)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {riskResult.keyDrivers.map((driver, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {driver.direction === "negative" ? (
                      <TrendingUp className="w-4 h-4 text-red-500" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-green-500" />
                    )}
                    <span className="text-sm">{driver.factor}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {driver.direction === "negative" ? "+" : "-"}
                    {(driver.impact * 100).toFixed(1)}%
                  </span>
                </div>
                <Progress
                  value={driver.impact * 100}
                  className={`h-2 ${
                    driver.direction === "negative" ? "[&>div]:bg-red-500" : "[&>div]:bg-green-500"
                  }`}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Personalized Recommendations</CardTitle>
          <CardDescription>
            Science-backed actions to reduce your cancer risk
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {riskResult.recommendations.map((rec, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-l-4 ${
                  rec.priority === "high"
                    ? "bg-red-50 border-red-500"
                    : rec.priority === "medium"
                    ? "bg-yellow-50 border-yellow-500"
                    : "bg-blue-50 border-blue-500"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h4 className="text-sm mb-1">{rec.title}</h4>
                    <p className="text-xs text-muted-foreground">{rec.description}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-xs ${
                      rec.priority === "high"
                        ? "border-red-500 text-red-700"
                        : rec.priority === "medium"
                        ? "border-yellow-500 text-yellow-700"
                        : "border-blue-500 text-blue-700"
                    }`}
                  >
                    {rec.priority}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
