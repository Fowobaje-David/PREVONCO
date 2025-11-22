import { useState, useEffect } from "react";
import { Onboarding } from "./components/Onboarding";
import { Dashboard } from "./components/Dashboard";
import { RiskExplainer } from "./components/RiskExplainer";
import { AICoach } from "./components/AICoach";
import { WhatIfSimulator } from "./components/WhatIfSimulator";
import { ProgressTracker } from "./components/ProgressTracker";
import { EnvironmentalMap } from "./components/EnvironmentalMap";
import { CommunityHub } from "./components/CommunityHub";
import { GeminiDiagnostic } from "./components/GeminiDiagnostic";
import { calculateRisk } from "./utils/riskEngine";
import type { UserProfile, RiskResult } from "./utils/riskEngine";
import {
  LayoutDashboard,
  Info,
  MessageCircle,
  Sliders,
  TrendingDown,
  Map,
  Users,
  Activity,
  Menu,
  X,
  LogOut,
  Loader2,
  Wrench,
} from "lucide-react";
import { Button } from "./components/ui/button";
import { 
  getAccessToken, 
  clearAccessToken,
  saveProfile, 
  getProfile,
  saveRiskAssessment,
  getRiskHistory,
} from "./utils/api";
import { Auth } from "./components/Auth";

type View = "dashboard" | "explainer" | "coach" | "simulator" | "progress" | "map" | "community" | "diagnostic";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [riskResult, setRiskResult] = useState<RiskResult | null>(null);
  const [currentView, setCurrentView] = useState<View>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [riskHistory, setRiskHistory] = useState<any[]>([]);

  // Check authentication on mount
  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      setIsAuthenticated(true);
      loadUserData();
    } else {
      setLoading(false);
    }
  }, []);

  // Load user data from backend
  const loadUserData = async () => {
    try {
      const profileData = await getProfile();
      if (profileData.profile) {
        setUserProfile(profileData.profile);
        const result = calculateRisk(profileData.profile);
        setRiskResult(result);
        setIsOnboarded(true);
      }
      
      // Load risk history
      const historyData = await getRiskHistory();
      setRiskHistory(historyData.history || []);
    } catch (error) {
      console.error("Error loading user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = () => {
    setIsAuthenticated(true);
    loadUserData();
  };

  const handleOnboardingComplete = async (profile: UserProfile) => {
    setUserProfile(profile);
    const result = calculateRisk(profile);
    setRiskResult(result);
    setIsOnboarded(true);
    
    // Save to backend
    try {
      await saveProfile(profile);
      await saveRiskAssessment(result, profile);
    } catch (error) {
      console.error("Error saving profile:", error);
    }
  };

  const handleLogout = () => {
    clearAccessToken();
    setIsAuthenticated(false);
    setIsOnboarded(false);
    setUserProfile(null);
    setRiskResult(null);
    setRiskHistory([]);
  };

  // Show auth screen if not authenticated
  if (!isAuthenticated) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your health data...</p>
        </div>
      </div>
    );
  }

  if (!isOnboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  if (!userProfile || !riskResult) return null;

  const navigation = [
    { id: "dashboard" as View, name: "Dashboard", icon: LayoutDashboard },
    { id: "explainer" as View, name: "Why This Risk?", icon: Info },
    { id: "coach" as View, name: "AI Coach", icon: MessageCircle },
    { id: "simulator" as View, name: "What-If Simulator", icon: Sliders },
    { id: "progress" as View, name: "Progress", icon: TrendingDown },
    { id: "map" as View, name: "Environmental", icon: Map },
    { id: "community" as View, name: "Community", icon: Users },
    { id: "diagnostic" as View, name: "Gemini Diagnostic", icon: Wrench },
  ];

  const renderContent = () => {
    switch (currentView) {
      case "dashboard":
        return <Dashboard riskResult={riskResult} userName="User" />;
      case "explainer":
        return <RiskExplainer riskResult={riskResult} />;
      case "coach":
        return <AICoach riskResult={riskResult} userProfile={userProfile} />;
      case "simulator":
        return (
          <WhatIfSimulator
            userProfile={userProfile}
            currentRisk={riskResult.cancerRiskIndex}
          />
        );
      case "progress":
        return <ProgressTracker currentRisk={riskResult.cancerRiskIndex} />;
      case "map":
        return <EnvironmentalMap />;
      case "community":
        return <CommunityHub />;
      case "diagnostic":
        return <GeminiDiagnostic />;
      default:
        return <Dashboard riskResult={riskResult} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-md hover:bg-gray-100"
              >
                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              <div className="flex items-center gap-2">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-2 rounded-lg">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl">Prevonco</h1>
                  <p className="text-xs text-muted-foreground">Cancer-Smart Living</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm">Risk Score</p>
                <p
                  className={`text-lg ${
                    riskResult.riskCategory === "Low"
                      ? "text-green-600"
                      : riskResult.riskCategory === "Moderate"
                      ? "text-yellow-600"
                      : "text-red-600"
                  }`}
                >
                  {(riskResult.cancerRiskIndex * 100).toFixed(0)}%
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar Navigation */}
        <aside
          className={`${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0 fixed lg:sticky top-16 left-0 z-30 w-64 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 transition-transform duration-300 overflow-y-auto`}
        >
          <nav className="p-4 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentView(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm">{item.name}</span>
                </button>
              );
            })}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-gray-200 mt-auto">
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 border border-purple-200">
              <h4 className="text-sm mb-2">Daily Tip</h4>
              <p className="text-xs text-muted-foreground">
                Eating a rainbow of vegetables provides diverse phytonutrients that support cancer
                prevention. Aim for 5+ colors daily!
              </p>
            </div>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-20 top-16"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-x-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {renderContent()}
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-muted-foreground">
            <p className="mb-2">
              <strong>Medical Disclaimer:</strong> Prevonco is a preventive health tool, not a
              diagnostic platform. Always consult healthcare professionals for medical advice.
            </p>
            <p>
              © 2025 Prevonco. Built with AI for cancer prevention research and education. |{" "}
              <a href="#" className="text-blue-600 hover:underline">
                Privacy Policy
              </a>{" "}
              |{" "}
              <a href="#" className="text-blue-600 hover:underline">
                Terms of Service
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}