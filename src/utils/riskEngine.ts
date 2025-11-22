// Risk Prediction Engine - Simulates ML model predictions
// In production, this would call a TensorFlow/PyTorch model

export interface UserProfile {
  age: number;
  gender: string;
  smoking: string;
  alcohol: string;
  exercise: string;
  diet: string;
  sleep: number;
  stress: string;
  familyHistory: boolean;
  bmi: number;
  sunExposure: string;
  occupation: string;
}

export interface RiskResult {
  cancerRiskIndex: number; // 0-1 scale
  riskCategory: "Low" | "Moderate" | "High" | "Very High";
  keyDrivers: Array<{
    factor: string;
    impact: number;
    direction: "positive" | "negative";
  }>;
  recommendations: Array<{
    title: string;
    description: string;
    priority: "high" | "medium" | "low";
  }>;
  shapValues: Record<string, number>;
}

// Simulated SHAP (SHapley Additive exPlanations) values
export function calculateRisk(profile: UserProfile): RiskResult {
  let baseRisk = 0.3; // Baseline population risk

  // Feature contributions (simulated SHAP values)
  const shapValues: Record<string, number> = {};

  // Smoking impact
  const smokingImpact = {
    never: -0.15,
    former: 0.05,
    occasional: 0.12,
    regular: 0.25,
    heavy: 0.35,
  }[profile.smoking] || 0;
  shapValues["Smoking"] = smokingImpact;

  // Alcohol impact
  const alcoholImpact = {
    none: -0.08,
    occasional: 0.02,
    moderate: 0.08,
    heavy: 0.18,
  }[profile.alcohol] || 0;
  shapValues["Alcohol"] = alcoholImpact;

  // Exercise impact
  const exerciseImpact = {
    sedentary: 0.12,
    light: 0.04,
    moderate: -0.08,
    active: -0.15,
  }[profile.exercise] || 0;
  shapValues["Exercise"] = exerciseImpact;

  // Diet impact
  const dietImpact = {
    poor: 0.15,
    average: 0.05,
    good: -0.05,
    excellent: -0.12,
  }[profile.diet] || 0;
  shapValues["Diet Quality"] = dietImpact;

  // Sleep impact
  const sleepImpact =
    profile.sleep < 6 ? 0.1 : profile.sleep > 8 ? 0.05 : -0.05;
  shapValues["Sleep"] = sleepImpact;

  // Stress impact
  const stressImpact = {
    low: -0.05,
    moderate: 0.03,
    high: 0.12,
    severe: 0.2,
  }[profile.stress] || 0;
  shapValues["Stress"] = stressImpact;

  // Family history impact
  const familyImpact = profile.familyHistory ? 0.2 : -0.05;
  shapValues["Family History"] = familyImpact;

  // BMI impact
  const bmiImpact =
    profile.bmi < 18.5
      ? 0.05
      : profile.bmi > 30
      ? 0.15
      : profile.bmi > 25
      ? 0.08
      : -0.05;
  shapValues["BMI"] = bmiImpact;

  // Sun exposure impact
  const sunImpact = {
    minimal: -0.02,
    moderate: 0.02,
    high: 0.1,
    extreme: 0.18,
  }[profile.sunExposure] || 0;
  shapValues["Sun Exposure"] = sunImpact;

  // Age impact (cancer risk increases with age)
  const ageImpact = profile.age > 50 ? 0.1 : profile.age > 40 ? 0.05 : 0;
  shapValues["Age"] = ageImpact;

  // Calculate total risk
  const totalRisk = Math.max(
    0,
    Math.min(
      1,
      baseRisk +
        smokingImpact +
        alcoholImpact +
        exerciseImpact +
        dietImpact +
        sleepImpact +
        stressImpact +
        familyImpact +
        bmiImpact +
        sunImpact +
        ageImpact
    )
  );

  // Determine risk category
  const riskCategory: RiskResult["riskCategory"] =
    totalRisk < 0.25
      ? "Low"
      : totalRisk < 0.5
      ? "Moderate"
      : totalRisk < 0.75
      ? "High"
      : "Very High";

  // Identify key drivers (top negative contributors)
  const drivers = Object.entries(shapValues)
    .map(([factor, impact]) => ({
      factor,
      impact: Math.abs(impact),
      direction: (impact > 0 ? "negative" : "positive") as
        | "positive"
        | "negative",
    }))
    .sort((a, b) => b.impact - a.impact)
    .slice(0, 5);

  // Generate recommendations
  const recommendations: RiskResult["recommendations"] = [];

  if (profile.smoking !== "never") {
    recommendations.push({
      title: "Quit or reduce smoking",
      description:
        "Smoking is one of the leading preventable causes of cancer. Quitting can reduce your risk by up to 50% within 5 years.",
      priority: "high",
    });
  }

  if (profile.exercise === "sedentary" || profile.exercise === "light") {
    recommendations.push({
      title: "Increase physical activity",
      description:
        "Aim for 150 minutes of moderate exercise per week. Regular activity reduces cancer risk by 20-30%.",
      priority: "high",
    });
  }

  if (profile.diet === "poor" || profile.diet === "average") {
    recommendations.push({
      title: "Improve diet quality",
      description:
        "Increase fiber, vegetables, and fruits. Reduce processed meats and refined sugars.",
      priority: "high",
    });
  }

  if (profile.sleep < 7) {
    recommendations.push({
      title: "Improve sleep hygiene",
      description:
        "Aim for 7-9 hours of quality sleep. Poor sleep disrupts immune function and increases cancer risk.",
      priority: "medium",
    });
  }

  if (profile.alcohol !== "none") {
    recommendations.push({
      title: "Reduce alcohol consumption",
      description:
        "Limit alcohol intake. Even moderate drinking increases risk of several cancers.",
      priority: "medium",
    });
  }

  if (profile.stress === "high" || profile.stress === "severe") {
    recommendations.push({
      title: "Manage stress levels",
      description:
        "Practice mindfulness, meditation, or yoga. Chronic stress weakens immune response.",
      priority: "medium",
    });
  }

  if (profile.bmi > 25) {
    recommendations.push({
      title: "Achieve healthy weight",
      description:
        "Obesity is linked to 13 types of cancer. Aim for BMI between 18.5-24.9.",
      priority: "medium",
    });
  }

  if (profile.sunExposure === "high" || profile.sunExposure === "extreme") {
    recommendations.push({
      title: "Reduce UV exposure",
      description:
        "Use SPF 30+ sunscreen, wear protective clothing, and avoid peak sun hours (10am-4pm).",
      priority: "low",
    });
  }

  return {
    cancerRiskIndex: totalRisk,
    riskCategory,
    keyDrivers: drivers,
    recommendations: recommendations.slice(0, 6),
    shapValues,
  };
}

// What-if simulator
export function simulateRiskChange(
  profile: UserProfile,
  changes: Partial<UserProfile>
): { original: number; modified: number; difference: number } {
  const originalRisk = calculateRisk(profile).cancerRiskIndex;
  const modifiedRisk = calculateRisk({ ...profile, ...changes }).cancerRiskIndex;
  return {
    original: originalRisk,
    modified: modifiedRisk,
    difference: originalRisk - modifiedRisk,
  };
}
