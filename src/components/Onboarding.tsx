import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import { Progress } from "./ui/progress";
import { ArrowRight, ArrowLeft, Activity } from "lucide-react";
import type { UserProfile } from "../utils/riskEngine";

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    age: 35,
    gender: "",
    smoking: "",
    alcohol: "",
    exercise: "",
    diet: "",
    sleep: 7,
    stress: "",
    familyHistory: false,
    bmi: 22,
    sunExposure: "",
    occupation: "",
  });

  const totalSteps = 4;
  const progress = ((step + 1) / totalSteps) * 100;

  const updateProfile = (key: keyof UserProfile, value: any) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      onComplete(profile as UserProfile);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-xl border-blue-100">
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-3 rounded-full">
              <Activity className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-center">Welcome to Prevonco</CardTitle>
          <CardDescription className="text-center">
            Your AI-powered partner for living cancer-smart. Let's create your personalized health profile.
          </CardDescription>
          <Progress value={progress} className="h-2" />
          <p className="text-center text-sm text-muted-foreground">
            Step {step + 1} of {totalSteps}
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {step === 0 && (
            <div className="space-y-4">
              <h3>Basic Information</h3>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={profile.age}
                    onChange={(e) => updateProfile("age", parseInt(e.target.value))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <Select value={profile.gender} onValueChange={(v) => updateProfile("gender", v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="bmi">BMI (Body Mass Index)</Label>
                  <Input
                    id="bmi"
                    type="number"
                    step="0.1"
                    value={profile.bmi}
                    onChange={(e) => updateProfile("bmi", parseFloat(e.target.value))}
                    className="mt-1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    BMI = weight(kg) / height(m)²
                  </p>
                </div>
                <div className="flex items-center space-x-2 pt-2">
                  <Checkbox
                    id="familyHistory"
                    checked={profile.familyHistory}
                    onCheckedChange={(checked) => updateProfile("familyHistory", checked)}
                  />
                  <Label htmlFor="familyHistory" className="cursor-pointer">
                    I have a family history of cancer
                  </Label>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h3>Lifestyle Habits</h3>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="smoking">Smoking Status</Label>
                  <Select value={profile.smoking} onValueChange={(v) => updateProfile("smoking", v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select smoking status" />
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
                <div>
                  <Label htmlFor="alcohol">Alcohol Consumption</Label>
                  <Select value={profile.alcohol} onValueChange={(v) => updateProfile("alcohol", v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select alcohol consumption" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="occasional">Occasional (1-2 drinks/week)</SelectItem>
                      <SelectItem value="moderate">Moderate (3-7 drinks/week)</SelectItem>
                      <SelectItem value="heavy">Heavy (8+ drinks/week)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="exercise">Physical Activity Level</Label>
                  <Select value={profile.exercise} onValueChange={(v) => updateProfile("exercise", v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select activity level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sedentary">Sedentary (little to no exercise)</SelectItem>
                      <SelectItem value="light">Light (1-2 days/week)</SelectItem>
                      <SelectItem value="moderate">Moderate (3-5 days/week)</SelectItem>
                      <SelectItem value="active">Active (6-7 days/week)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3>Health & Wellness</h3>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="diet">Diet Quality</Label>
                  <Select value={profile.diet} onValueChange={(v) => updateProfile("diet", v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select diet quality" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="poor">Poor (high processed foods)</SelectItem>
                      <SelectItem value="average">Average (mixed diet)</SelectItem>
                      <SelectItem value="good">Good (balanced, mostly whole foods)</SelectItem>
                      <SelectItem value="excellent">Excellent (Mediterranean/plant-based)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="sleep">Average Sleep (hours/night)</Label>
                  <Input
                    id="sleep"
                    type="number"
                    step="0.5"
                    value={profile.sleep}
                    onChange={(e) => updateProfile("sleep", parseFloat(e.target.value))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="stress">Stress Level</Label>
                  <Select value={profile.stress} onValueChange={(v) => updateProfile("stress", v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select stress level" />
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
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3>Environmental Factors</h3>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="sunExposure">Sun Exposure</Label>
                  <Select value={profile.sunExposure} onValueChange={(v) => updateProfile("sunExposure", v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select sun exposure level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="minimal">Minimal (mostly indoors)</SelectItem>
                      <SelectItem value="moderate">Moderate (some outdoor time)</SelectItem>
                      <SelectItem value="high">High (frequent outdoor activities)</SelectItem>
                      <SelectItem value="extreme">Extreme (outdoor occupation)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="occupation">Occupation Type</Label>
                  <Select value={profile.occupation} onValueChange={(v) => updateProfile("occupation", v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select occupation type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="office">Office/Desk work</SelectItem>
                      <SelectItem value="outdoor">Outdoor work</SelectItem>
                      <SelectItem value="healthcare">Healthcare</SelectItem>
                      <SelectItem value="manufacturing">Manufacturing/Industrial</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                  <p className="text-sm text-blue-900">
                    🔒 Your data is encrypted and secure. We never share personal health information without your explicit consent.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between pt-6">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={step === 0}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button onClick={handleNext} className="bg-blue-600 hover:bg-blue-700">
              {step === totalSteps - 1 ? "Complete Assessment" : "Next"}
              {step !== totalSteps - 1 && <ArrowRight className="w-4 h-4 ml-2" />}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
