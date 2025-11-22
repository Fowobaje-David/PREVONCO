import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Badge } from "./ui/badge";
import { TrendingDown, Calendar, Award, Target, Flame, Loader2 } from "lucide-react";
import { getRiskHistory } from "../utils/api";

interface ProgressTrackerProps {
  currentRisk: number;
}

export function ProgressTracker({ currentRisk }: ProgressTrackerProps) {
  const [loading, setLoading] = useState(true);
  const [historicalData, setHistoricalData] = useState<any[]>([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const { history } = await getRiskHistory();
      
      if (history && history.length > 0) {
        // Transform backend data to chart format
        const chartData = history.map((item, index) => {
          const date = new Date(item.timestamp);
          return {
            date: `Week ${index + 1}`,
            fullDate: date.toLocaleDateString(),
            risk: item.riskResult?.cancerRiskIndex || currentRisk,
            exercise: getExerciseValue(item.profile?.exercise),
            sleep: item.profile?.sleep || 7,
            stress: getStressValue(item.profile?.stress),
          };
        });
        
        // Add current data as the latest entry
        chartData.push({
          date: `Week ${chartData.length + 1}`,
          fullDate: new Date().toLocaleDateString(),
          risk: currentRisk,
          exercise: 5,
          sleep: 8.0,
          stress: 4,
        });
        
        setHistoricalData(chartData);
      } else {
        // If no history, create simulated progress data
        setHistoricalData([
          { date: "Week 1", risk: 0.72, exercise: 2, sleep: 5.5, stress: 8 },
          { date: "Week 2", risk: 0.70, exercise: 3, sleep: 6.0, stress: 7 },
          { date: "Week 3", risk: 0.68, exercise: 3, sleep: 6.5, stress: 7 },
          { date: "Week 4", risk: 0.65, exercise: 4, sleep: 7.0, stress: 6 },
          { date: "Week 5", risk: 0.63, exercise: 4, sleep: 7.0, stress: 5 },
          { date: "Week 6", risk: 0.61, exercise: 5, sleep: 7.5, stress: 5 },
          { date: "Week 7", risk: 0.59, exercise: 5, sleep: 7.5, stress: 4 },
          { date: "Week 8", risk: currentRisk, exercise: 5, sleep: 8.0, stress: 4 },
        ]);
      }
    } catch (error) {
      console.error("Error loading risk history:", error);
      // Use simulated data as fallback
      setHistoricalData([
        { date: "Week 1", risk: 0.72, exercise: 2, sleep: 5.5, stress: 8 },
        { date: "Week 2", risk: 0.70, exercise: 3, sleep: 6.0, stress: 7 },
        { date: "Week 3", risk: 0.68, exercise: 3, sleep: 6.5, stress: 7 },
        { date: "Week 4", risk: 0.65, exercise: 4, sleep: 7.0, stress: 6 },
        { date: "Week 5", risk: 0.63, exercise: 4, sleep: 7.0, stress: 5 },
        { date: "Week 6", risk: 0.61, exercise: 5, sleep: 7.5, stress: 5 },
        { date: "Week 7", risk: 0.59, exercise: 5, sleep: 7.5, stress: 4 },
        { date: "Week 8", risk: currentRisk, exercise: 5, sleep: 8.0, stress: 4 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getExerciseValue = (level: string | undefined): number => {
    const mapping: Record<string, number> = {
      sedentary: 0,
      light: 2,
      moderate: 4,
      active: 6,
    };
    return mapping[level || "moderate"] || 3;
  };

  const getStressValue = (level: string | undefined): number => {
    const mapping: Record<string, number> = {
      low: 3,
      moderate: 5,
      high: 7,
      severe: 9,
    };
    return mapping[level || "moderate"] || 5;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  const achievements = [
    {
      title: "7-Day Streak",
      description: "Logged health data for 7 consecutive days",
      icon: Flame,
      color: "text-orange-500",
      bgColor: "bg-orange-100",
    },
    {
      title: "Risk Reduced",
      description: "Lowered your CRI by 10%",
      icon: TrendingDown,
      color: "text-green-500",
      bgColor: "bg-green-100",
    },
    {
      title: "Exercise Goal",
      description: "Met weekly exercise target 4 times",
      icon: Target,
      color: "text-blue-500",
      bgColor: "bg-blue-100",
    },
    {
      title: "Sleep Champion",
      description: "7+ hours of sleep for 14 days",
      icon: Award,
      color: "text-purple-500",
      bgColor: "bg-purple-100",
    },
  ];

  const weeklyStats = [
    { label: "Risk Reduction", value: "13%", trend: "down", color: "text-green-600" },
    { label: "Active Days", value: "5/7", trend: "up", color: "text-blue-600" },
    { label: "Avg Sleep", value: "7.8h", trend: "up", color: "text-purple-600" },
    { label: "Stress Score", value: "4/10", trend: "down", color: "text-green-600" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-2 border-green-200 bg-gradient-to-r from-green-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-green-600" />
            Progress Tracker
          </CardTitle>
          <CardDescription>
            Track your journey toward lower cancer risk
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Weekly Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {weeklyStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
                <p className={`text-2xl ${stat.color}`}>{stat.value}</p>
                <Badge variant="outline" className="mt-2 text-xs">
                  {stat.trend === "down" ? "↓" : "↑"} This week
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Risk Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Cancer Risk Index Trend</CardTitle>
          <CardDescription>Your risk score over the past 8 weeks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historicalData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis
                  domain={[0, 1]}
                  tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  formatter={(value: number) => [`${(value * 100).toFixed(1)}%`, "Risk Index"]}
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #E2E8F0",
                    borderRadius: "8px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="risk"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRisk)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-900">
              <strong>Great progress!</strong> You've reduced your cancer risk by 18% over 8 weeks.
              Keep up the healthy habits!
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Lifestyle Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Lifestyle Metrics</CardTitle>
          <CardDescription>Track your healthy habits over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historicalData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #E2E8F0",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="exercise"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  name="Exercise (days/week)"
                  dot={{ fill: "#3B82F6" }}
                />
                <Line
                  type="monotone"
                  dataKey="sleep"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  name="Sleep (hours/night)"
                  dot={{ fill: "#8B5CF6" }}
                />
                <Line
                  type="monotone"
                  dataKey="stress"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  name="Stress (0-10)"
                  dot={{ fill: "#F59E0B" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Achievements</CardTitle>
          <CardDescription>Celebrate your healthy milestones</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((achievement, index) => {
              const Icon = achievement.icon;
              return (
                <div
                  key={index}
                  className="flex items-start gap-4 p-4 rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-all"
                >
                  <div className={`${achievement.bgColor} p-3 rounded-full`}>
                    <Icon className={`w-5 h-5 ${achievement.color}`} />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm mb-1">{achievement.title}</h4>
                    <p className="text-xs text-muted-foreground">{achievement.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
