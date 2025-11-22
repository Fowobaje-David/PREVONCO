import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Slider } from "./ui/slider";
import { Badge } from "./ui/badge";
import { TrendingDown, TrendingUp, RefreshCw, Lightbulb } from "lucide-react";
import { simulateRiskChange } from "../utils/riskEngine";
import type { UserProfile } from "../utils/riskEngine";

interface WhatIfSimulatorProps {
  userProfile: UserProfile;
  currentRisk: number;
}

export function WhatIfSimulator({ userProfile, currentRisk }: WhatIfSimulatorProps) {
  const [modifications, setModifications] = useState<Partial<UserProfile>>({});
  const [simulatedRisk, setSimulatedRisk] = useState<number | null>(null);

  const handleSimulate = async () => {
    if (Object.keys(modifications).length === 0) return;
    const result = simulateRiskChange(userProfile, modifications);
    setSimulatedRisk(result.modified);
    
    // Optionally save simulation to backend for analytics
    try {
      const { saveDailyLog } = await import("../utils/api");
      await saveDailyLog({
        type: "simulation",
        modifications,
        originalRisk: result.original,
        modifiedRisk: result.modified,
        difference: result.difference,
      });
    } catch (error) {
      console.log("Failed to log simulation:", error);
    }
  };

  const handleReset = () => {
    setModifications({});
    setSimulatedRisk(null);
  };

  const updateModification = (key: keyof UserProfile, value: any) => {
    setModifications((prev) => ({ ...prev, [key]: value }));
  };

  const riskDifference =
    simulatedRisk !== null ? ((currentRisk - simulatedRisk) * 100).toFixed(1) : null;

  const scenarios = [
    {
      name: "Quit Smoking",
      changes: { smoking: "never" },
      description: "See the impact of quitting smoking completely",
    },
    {
      name: "Active Lifestyle",
      changes: { exercise: "active", diet: "excellent" },
      description: "Regular exercise + Mediterranean diet",
    },
    {
      name: "Better Sleep",
      changes: { sleep: 8, stress: "low" },
      description: "Optimize sleep and reduce stress",
    },
    {
      name: "No Alcohol",
      changes: { alcohol: "none" },
      description: "Eliminate alcohol consumption",
    },
  ];

  const applyScenario = (changes: Partial<UserProfile>) => {
    setModifications(changes);
    const result = simulateRiskChange(userProfile, changes);
    setSimulatedRisk(result.modified);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-purple-600" />
            What-If Simulator
          </CardTitle>
          <CardDescription>
            Model how lifestyle changes could impact your cancer risk
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Current vs Simulated Risk */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Current Risk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-blue-600">{(currentRisk * 100).toFixed(0)}%</div>
            <p className="text-xs text-muted-foreground mt-1">Based on your current lifestyle</p>
          </CardContent>
        </Card>

        <Card className={simulatedRisk !== null ? "border-2 border-green-500" : ""}>
          <CardHeader>
            <CardTitle className="text-sm flex items-center justify-between">
              Simulated Risk
              {simulatedRisk !== null && riskDifference && (
                <Badge
                  variant="outline"
                  className={
                    parseFloat(riskDifference) > 0
                      ? "border-green-500 text-green-700"
                      : "border-red-500 text-red-700"
                  }
                >
                  {parseFloat(riskDifference) > 0 ? (
                    <TrendingDown className="w-3 h-3 mr-1" />
                  ) : (
                    <TrendingUp className="w-3 h-3 mr-1" />
                  )}
                  {Math.abs(parseFloat(riskDifference))}%
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-3xl ${
                simulatedRisk !== null
                  ? simulatedRisk < currentRisk
                    ? "text-green-600"
                    : "text-red-600"
                  : "text-gray-400"
              }`}
            >
              {simulatedRisk !== null ? `${(simulatedRisk * 100).toFixed(0)}%` : "--"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {simulatedRisk !== null ? "With your modifications" : "Make changes to see impact"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Scenarios */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Scenarios</CardTitle>
          <CardDescription>Try these evidence-based lifestyle changes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {scenarios.map((scenario, index) => (
              <button
                key={index}
                onClick={() => applyScenario(scenario.changes)}
                className="text-left p-4 rounded-lg border-2 border-gray-200 hover:border-purple-400 hover:bg-purple-50 transition-all"
              >
                <h4 className="text-sm mb-1">{scenario.name}</h4>
                <p className="text-xs text-muted-foreground">{scenario.description}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Custom Modifications */}
      <Card>
        <CardHeader>
          <CardTitle>Custom Modifications</CardTitle>
          <CardDescription>Adjust individual factors to see their impact</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Smoking */}
            <div>
              <label className="text-sm mb-2 block">Smoking Status</label>
              <Select
                value={modifications.smoking || userProfile.smoking}
                onValueChange={(v) => updateModification("smoking", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="never">Never smoked</SelectItem>
                  <SelectItem value="former">Former smoker</SelectItem>
                  <SelectItem value="occasional">Occasional smoker</SelectItem>
                  <SelectItem value="regular">Regular smoker</SelectItem>
                  <SelectItem value="heavy">Heavy smoker</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Alcohol */}
            <div>
              <label className="text-sm mb-2 block">Alcohol Consumption</label>
              <Select
                value={modifications.alcohol || userProfile.alcohol}
                onValueChange={(v) => updateModification("alcohol", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="occasional">Occasional</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="heavy">Heavy</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Exercise */}
            <div>
              <label className="text-sm mb-2 block">Physical Activity</label>
              <Select
                value={modifications.exercise || userProfile.exercise}
                onValueChange={(v) => updateModification("exercise", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sedentary">Sedentary</SelectItem>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Diet */}
            <div>
              <label className="text-sm mb-2 block">Diet Quality</label>
              <Select
                value={modifications.diet || userProfile.diet}
                onValueChange={(v) => updateModification("diet", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="poor">Poor</SelectItem>
                  <SelectItem value="average">Average</SelectItem>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="excellent">Excellent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sleep */}
            <div>
              <label className="text-sm mb-2 block">
                Sleep: {modifications.sleep || userProfile.sleep} hours/night
              </label>
              <Slider
                value={[modifications.sleep || userProfile.sleep]}
                onValueChange={(v) => updateModification("sleep", v[0])}
                min={4}
                max={10}
                step={0.5}
                className="mt-2"
              />
            </div>

            {/* Stress */}
            <div>
              <label className="text-sm mb-2 block">Stress Level</label>
              <Select
                value={modifications.stress || userProfile.stress}
                onValueChange={(v) => updateModification("stress", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="severe">Severe</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button onClick={handleSimulate} className="flex-1 bg-purple-600 hover:bg-purple-700">
              <RefreshCw className="w-4 h-4 mr-2" />
              Simulate Changes
            </Button>
            <Button variant="outline" onClick={handleReset}>
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Insights */}
      {simulatedRisk !== null && riskDifference && (
        <Card className="border-l-4 border-l-green-500 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              {parseFloat(riskDifference) > 0 ? (
                <TrendingDown className="w-6 h-6 text-green-600 flex-shrink-0" />
              ) : (
                <TrendingUp className="w-6 h-6 text-red-600 flex-shrink-0" />
              )}
              <div>
                <h4 className="text-sm mb-2">Simulation Result</h4>
                <p className="text-sm text-gray-700">
                  {parseFloat(riskDifference) > 0 ? (
                    <>
                      Your modifications could reduce your cancer risk by{" "}
                      <strong className="text-green-700">
                        {Math.abs(parseFloat(riskDifference))}%
                      </strong>
                      . Small, consistent lifestyle changes can have a significant long-term impact on
                      your health.
                    </>
                  ) : (
                    <>
                      These changes would increase your cancer risk by{" "}
                      <strong className="text-red-700">
                        {Math.abs(parseFloat(riskDifference))}%
                      </strong>
                      . Consider focusing on positive lifestyle modifications instead.
                    </>
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
