import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";
import { useState } from "react";
import {
  Users,
  TrendingDown,
  Award,
  Share2,
  Lock,
  Globe,
  BarChart3,
} from "lucide-react";

export function CommunityHub() {
  const [dataSharing, setDataSharing] = useState(false);

  // Aggregated community insights (anonymized)
  const communityStats = {
    totalUsers: 127834,
    averageRiskReduction: 15.3,
    mostImprovedHabit: "Exercise",
    activeUsers: 89243,
  };

  const topHabits = [
    { habit: "Regular Exercise", users: 72451, improvement: 23, color: "bg-blue-500" },
    { habit: "Quit Smoking", users: 18234, improvement: 48, color: "bg-green-500" },
    { habit: "Improved Diet", users: 65789, improvement: 19, color: "bg-orange-500" },
    { habit: "Better Sleep", users: 54321, improvement: 16, color: "bg-purple-500" },
    { habit: "Stress Management", users: 43210, improvement: 21, color: "bg-pink-500" },
  ];

  const leaderboard = [
    { rank: 1, name: "Alex M.", improvement: 42, streak: 89 },
    { rank: 2, name: "Sarah K.", improvement: 38, streak: 76 },
    { rank: 3, name: "David L.", improvement: 35, streak: 67 },
    { rank: 4, name: "Maria G.", improvement: 33, streak: 58 },
    { rank: 5, name: "James P.", improvement: 31, streak: 54 },
  ];

  const researchContributions = {
    dataPoints: 4567890,
    studies: 23,
    publications: 7,
    impact: "High",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            Community Hub
          </CardTitle>
          <CardDescription>
            Join a global community committed to cancer prevention
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Community Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <Users className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <p className="text-2xl text-blue-600">{communityStats.totalUsers.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">Total Users</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6 text-center">
            <TrendingDown className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <p className="text-2xl text-green-600">{communityStats.averageRiskReduction}%</p>
            <p className="text-xs text-muted-foreground mt-1">Avg Risk Reduction</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6 text-center">
            <Award className="w-8 h-8 text-orange-500 mx-auto mb-2" />
            <p className="text-2xl text-orange-600">{communityStats.mostImprovedHabit}</p>
            <p className="text-xs text-muted-foreground mt-1">Top Habit Change</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6 text-center">
            <BarChart3 className="w-8 h-8 text-purple-500 mx-auto mb-2" />
            <p className="text-2xl text-purple-600">{communityStats.activeUsers.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">Active This Week</p>
          </CardContent>
        </Card>
      </div>

      {/* Top Habit Changes */}
      <Card>
        <CardHeader>
          <CardTitle>Most Effective Habit Changes</CardTitle>
          <CardDescription>
            Community-wide data on lifestyle improvements and their impact
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {topHabits.map((habit, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${habit.color}`} />
                  <span className="text-sm">{habit.habit}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm text-green-600">↓ {habit.improvement}%</span>
                  <p className="text-xs text-muted-foreground">
                    {habit.users.toLocaleString()} users
                  </p>
                </div>
              </div>
              <Progress value={(habit.users / communityStats.totalUsers) * 100} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle>Community Leaderboard</CardTitle>
          <CardDescription>
            Top performers this month (anonymized usernames)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {leaderboard.map((user) => (
              <div
                key={user.rank}
                className={`p-4 rounded-lg border-2 ${
                  user.rank === 1
                    ? "border-yellow-400 bg-yellow-50"
                    : user.rank === 2
                    ? "border-gray-300 bg-gray-50"
                    : user.rank === 3
                    ? "border-orange-300 bg-orange-50"
                    : "border-gray-200"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        user.rank === 1
                          ? "bg-yellow-400 text-white"
                          : user.rank === 2
                          ? "bg-gray-400 text-white"
                          : user.rank === 3
                          ? "bg-orange-400 text-white"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {user.rank}
                    </div>
                    <div>
                      <p className="text-sm">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.streak} day streak</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-green-500 text-green-700">
                    ↓ {user.improvement}%
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Data Sharing & Privacy */}
      <Card className="border-2 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-blue-600" />
            Contribute to Cancer Research
          </CardTitle>
          <CardDescription>
            Help advance preventive cancer research by sharing anonymized data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-3">
              {dataSharing ? (
                <Globe className="w-5 h-5 text-blue-600" />
              ) : (
                <Lock className="w-5 h-5 text-gray-600" />
              )}
              <div>
                <Label htmlFor="data-sharing">Enable Data Contribution</Label>
                <p className="text-xs text-muted-foreground">
                  {dataSharing
                    ? "Your anonymized data is helping cancer research"
                    : "Your data is private and not shared"}
                </p>
              </div>
            </div>
            <Switch
              id="data-sharing"
              checked={dataSharing}
              onCheckedChange={setDataSharing}
            />
          </div>

          <div className="space-y-3 text-sm">
            <h4>What gets shared:</h4>
            <ul className="space-y-2 text-xs text-muted-foreground ml-4">
              <li>✓ Anonymized lifestyle habits and health metrics</li>
              <li>✓ Risk score trends (no personal identifiers)</li>
              <li>✓ Aggregated demographic data (age range, region)</li>
              <li>✗ Never: Name, email, exact location, or medical records</li>
            </ul>
          </div>

          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <h4 className="text-sm mb-2">Research Impact</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-xl text-green-600">
                  {researchContributions.dataPoints.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">Data Points</p>
              </div>
              <div>
                <p className="text-xl text-green-600">{researchContributions.studies}</p>
                <p className="text-xs text-muted-foreground">Active Studies</p>
              </div>
              <div>
                <p className="text-xl text-green-600">{researchContributions.publications}</p>
                <p className="text-xs text-muted-foreground">Publications</p>
              </div>
              <div>
                <p className="text-xl text-green-600">{researchContributions.impact}</p>
                <p className="text-xs text-muted-foreground">Impact Level</p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-yellow-900">
                <p>
                  <strong>Privacy Guarantee:</strong> All data is encrypted with AES-256, anonymized
                  through differential privacy techniques, and stored in HIPAA/GDPR-compliant
                  infrastructure. You can withdraw consent at any time.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Success Stories */}
      <Card>
        <CardHeader>
          <CardTitle>Community Success Stories</CardTitle>
          <CardDescription>Anonymized testimonials from our community</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 rounded-lg bg-gradient-to-r from-green-50 to-blue-50 border border-green-200">
            <p className="text-sm italic mb-2">
              "I reduced my cancer risk by 35% in 6 months by following the AI coach's
              recommendations. The what-if simulator really motivated me to make changes!"
            </p>
            <p className="text-xs text-muted-foreground">— User #84729, Age 42, reduced from 68% to 44%</p>
          </div>

          <div className="p-4 rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200">
            <p className="text-sm italic mb-2">
              "As a former smoker, seeing my risk drop week by week kept me motivated to stay
              smoke-free. The community support is incredible."
            </p>
            <p className="text-xs text-muted-foreground">— User #92341, Age 55, quit smoking 4 months ago</p>
          </div>

          <div className="p-4 rounded-lg bg-gradient-to-r from-orange-50 to-yellow-50 border border-orange-200">
            <p className="text-sm italic mb-2">
              "The environmental map helped me understand pollution in my area. I now plan outdoor
              exercise around air quality reports."
            </p>
            <p className="text-xs text-muted-foreground">— User #73512, Age 38, improved exercise consistency by 200%</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
