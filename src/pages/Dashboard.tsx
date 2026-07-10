import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, MapPin, Recycle, Award, Users, Calendar, Target, Star } from "lucide-react";
import { Link } from "react-router-dom";
import {
  useAppState,
  getEnvironmentalImpact,
  getTotalReports,
  getTotalCollectedKg,
  getCommunityRank,
  BASELINE_COLLECTED_KG,
  timeAgo,
} from "@/lib/store";

const GOAL_REPORTS = 20;
const GOAL_KG = 50;
const GOAL_TOKENS = 1000;

const activityIcon = {
  report: MapPin,
  collect: Recycle,
  redeem: Award,
  achievement: Star,
  checkin: Calendar,
} as const;

const Dashboard = () => {
  const state = useAppState();

  const reportsSubmitted = getTotalReports(state);
  const totalCollectedKg = getTotalCollectedKg(state);

  const impact = getEnvironmentalImpact({
    ...state,
    collections: [
      ...state.collections,
      { id: "baseline", reportId: "baseline", location: "", type: "", weightKg: BASELINE_COLLECTED_KG, tokensEarned: 0, completedAt: 0 },
    ],
  });

  const reportsThisWeek = state.reports.filter(
    (r) => r.source === "user" && Date.now() - r.createdAt < 1000 * 60 * 60 * 24 * 7
  ).length;
  const kgThisWeek = state.collections
    .filter((c) => Date.now() - c.completedAt < 1000 * 60 * 60 * 24 * 7)
    .reduce((sum, c) => sum + c.weightKg, 0);

  const communityRank = getCommunityRank(state.tokens);

  const recentActivity = [...state.activity].sort((a, b) => b.timestamp - a.timestamp).slice(0, 3);

  const goalReportsPct = Math.min(100, (reportsSubmitted / GOAL_REPORTS) * 100);
  const goalKgPct = Math.min(100, (totalCollectedKg / GOAL_KG) * 100);
  const goalTokensPct = Math.min(100, (state.tokens / GOAL_TOKENS) * 100);
  const nextRewardTarget = Math.ceil((state.tokens + 1) / 500) * 500;

  return (
    <div className="min-h-screen bg-eco-light dark:bg-background py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header Section */}
        <div className="mb-8 animate-fade-in-up">
          <h1 className="text-4xl font-bold text-eco-dark mb-2">Your Impact Dashboard</h1>
          <p className="text-xl text-muted-foreground">
            Track your contribution to a cleaner environment and see your positive impact grow
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-card hover-scale animate-fade-in-up animate-delay-100">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">REPORTS SUBMITTED</CardTitle>
              <MapPin className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-eco-dark mb-1">{reportsSubmitted}</div>
              <div className="flex items-center text-sm">
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-green-500">+{reportsThisWeek} this week</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card hover-scale animate-fade-in-up animate-delay-150">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">WASTE COLLECTED</CardTitle>
              <Recycle className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-eco-dark mb-1">{totalCollectedKg} kg</div>
              <div className="flex items-center text-sm">
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-green-500">+{Math.round(kgThisWeek * 10) / 10} kg this week</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card hover-scale animate-fade-in-up animate-delay-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">TOKENS EARNED</CardTitle>
              <Award className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-eco-dark mb-1">{state.tokens.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">Next reward at {nextRewardTarget}</div>
              <Progress value={(state.tokens / nextRewardTarget) * 100} className="mt-2" />
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card hover-scale animate-fade-in-up animate-delay-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">COMMUNITY RANK</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-eco-dark mb-1">#{communityRank}</div>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                Top 15% this month
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Recent Activity & Goals */}
          <div className="lg:col-span-2 space-y-6">
            {/* Recent Activity */}
            <Card className="border-0 shadow-card animate-fade-in-up animate-delay-100">
              <CardHeader>
                <CardTitle className="flex items-center text-eco-dark">
                  <Calendar className="h-5 w-5 mr-2" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((item) => {
                    const Icon = activityIcon[item.type];
                    return (
                      <div key={item.id} className="flex items-start space-x-4 p-4 bg-eco-light dark:bg-muted rounded-lg">
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                          <Icon className="h-4 w-4 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-eco-dark">{item.title}</h4>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                          <span className="text-xs text-muted-foreground">{timeAgo(item.timestamp)}</span>
                        </div>
                        {item.tokens !== 0 && (
                          <Badge className={item.tokens > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                            {item.tokens > 0 ? "+" : ""}
                            {item.tokens} tokens
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Goals & Challenges */}
            <Card className="border-0 shadow-card animate-fade-in-up animate-delay-200">
              <CardHeader>
                <CardTitle className="flex items-center text-eco-dark">
                  <Target className="h-5 w-5 mr-2" />
                  Monthly Goals
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">Report {GOAL_REPORTS} Waste Locations</span>
                      <span className="text-sm text-muted-foreground">
                        {reportsSubmitted}/{GOAL_REPORTS}
                      </span>
                    </div>
                    <Progress value={goalReportsPct} className="mb-2" />
                    <p className="text-xs text-muted-foreground">
                      {Math.max(0, GOAL_REPORTS - reportsSubmitted)} more reports to complete this goal
                    </p>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">Collect {GOAL_KG}kg of Waste</span>
                      <span className="text-sm text-muted-foreground">
                        {totalCollectedKg}/{GOAL_KG} kg
                      </span>
                    </div>
                    <Progress value={goalKgPct} className="mb-2" />
                    <p className="text-xs text-muted-foreground">
                      {Math.max(0, Math.round((GOAL_KG - totalCollectedKg) * 10) / 10)}kg remaining this month
                    </p>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">Earn {GOAL_TOKENS} Tokens</span>
                      <span className="text-sm text-muted-foreground">
                        {state.tokens}/{GOAL_TOKENS}
                      </span>
                    </div>
                    <Progress value={goalTokensPct} className="mb-2" />
                    <p className="text-xs text-muted-foreground">
                      {Math.max(0, GOAL_TOKENS - state.tokens)} tokens to reach monthly target
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Quick Actions & Leaderboard */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="border-0 shadow-card animate-fade-in-up animate-delay-100">
              <CardHeader>
                <CardTitle className="text-eco-dark">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button asChild className="w-full bg-gradient-to-r from-primary to-eco-secondary hover:opacity-90">
                  <Link to="/report">
                    <MapPin className="h-4 w-4 mr-2" />
                    Report New Waste
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="w-full border-primary text-primary hover:bg-primary hover:text-white"
                >
                  <Link to="/collect">
                    <Recycle className="h-4 w-4 mr-2" />
                    Find Waste to Collect
                  </Link>
                </Button>
                <Button asChild variant="secondary" className="w-full">
                  <Link to="/rewards">
                    <Award className="h-4 w-4 mr-2" />
                    View Rewards
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Local Leaderboard */}
            <Card className="border-0 shadow-card animate-fade-in-up animate-delay-200">
              <CardHeader>
                <CardTitle className="text-eco-dark">Community Leaders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      1
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">EcoWarrior2024</p>
                      <p className="text-sm text-muted-foreground">1,250 tokens</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      2
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">GreenHero</p>
                      <p className="text-sm text-muted-foreground">1,100 tokens</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-amber-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      3
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">CleanStreets</p>
                      <p className="text-sm text-muted-foreground">950 tokens</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {communityRank}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">You</p>
                        <p className="text-sm text-muted-foreground">{state.tokens.toLocaleString()} tokens</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Environmental Impact */}
            <Card className="border-0 shadow-card animate-fade-in-up animate-delay-300">
              <CardHeader>
                <CardTitle className="text-eco-dark">Your Environmental Impact</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium">CO2 Saved</span>
                      <span className="text-sm font-bold text-green-600">{impact.co2SavedKg} kg</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Equivalent to planting {impact.treesEquivalent} tree{impact.treesEquivalent === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium">Water Saved</span>
                      <span className="text-sm font-bold text-blue-600">{impact.waterSavedL} L</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Through proper recycling</p>
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium">Landfill Diverted</span>
                      <span className="text-sm font-bold text-primary">{totalCollectedKg} kg</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Waste properly disposed</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
