import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Award, Coins, Trophy, Star, Zap, TrendingUp, Target } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAppState, redeemReward, dailyCheckIn, getLevel, getMonthlyTokens, getAchievements, timeAgo } from "@/lib/store";

const availableRewards = [
  { id: 1, name: "Eco-Friendly Water Bottle", cost: 200, category: "Products", inStock: true, description: "Stainless steel, BPA-free bottle" },
  { id: 2, name: "CleanCity T-Shirt", cost: 150, category: "Apparel", inStock: true, description: "100% organic cotton, various sizes" },
  { id: 3, name: "$10 Green Store Voucher", cost: 300, category: "Vouchers", inStock: true, description: "Use at partner eco-friendly stores" },
  { id: 4, name: "Tree Planting Certificate", cost: 500, category: "Environmental", inStock: true, description: "Plant a tree in your name" },
  { id: 5, name: "Premium Recycling Kit", cost: 400, category: "Products", inStock: false, description: "Complete home recycling solution" },
  { id: 6, name: "Monthly Gym Membership", cost: 800, category: "Services", inStock: true, description: "One month at partner fitness centers" },
];

const getCategoryColor = (category: string) => {
  switch (category) {
    case "Products":
      return "bg-blue-100 text-blue-800";
    case "Apparel":
      return "bg-purple-100 text-purple-800";
    case "Vouchers":
      return "bg-green-100 text-green-800";
    case "Environmental":
      return "bg-emerald-100 text-emerald-800";
    case "Services":
      return "bg-orange-100 text-orange-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const Rewards = () => {
  const state = useAppState();
  const { toast } = useToast();

  const { level, nextLevelTokens, title } = getLevel(state.tokens);
  const monthlyTokens = getMonthlyTokens(state);
  const achievements = getAchievements(state);
  const recentActivity = [...state.activity].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);

  const specialOffers = [
    { title: "Weekend Bonus", description: "Double tokens for weekend collections!", expires: "2 days left", bonus: "2x tokens" },
    { title: "Streak Reward", description: "Maintain a 20-day streak for bonus rewards", progress: Math.min(100, (state.streakDays / 20) * 100), target: "20 days" },
    { title: "Community Goal", description: "Help reach 1000 reports this month", progress: 68, target: "1000 reports" },
  ];

  const handleRedeem = (reward: (typeof availableRewards)[number]) => {
    const success = redeemReward(reward);
    if (success) {
      toast({
        title: "Reward redeemed!",
        description: `You redeemed "${reward.name}" for ${reward.cost} CleanTokens.`,
      });
    } else {
      toast({
        title: "Not enough tokens",
        description: `You need ${reward.cost - state.tokens} more CleanTokens for this reward.`,
        variant: "destructive",
      });
    }
  };

  const handleCheckIn = () => {
    const bonus = dailyCheckIn();
    if (bonus > 0) {
      toast({ title: "Checked in!", description: `+${bonus} CleanTokens. Come back tomorrow to keep your streak!` });
    } else {
      toast({ title: "Already checked in", description: "You've already checked in today — come back tomorrow." });
    }
  };

  return (
    <div className="min-h-screen bg-eco-light dark:bg-background py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in-up">
          <h1 className="text-4xl font-bold text-eco-dark mb-4">CleanTokens & Rewards</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Earn tokens for your environmental actions and redeem them for amazing rewards!
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Stats Sidebar */}
          <div className="space-y-6 animate-fade-in-up animate-delay-100">
            {/* Token Balance */}
            <Card className="border-0 shadow-card">
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-eco-dark">Your Balance</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div key={state.tokens} className="text-4xl font-bold text-primary mb-2 animate-token-pop">
                  {state.tokens.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground mb-4">CleanTokens</div>
                <Badge className="bg-green-100 text-green-800">+{monthlyTokens} this month</Badge>
              </CardContent>
            </Card>

            {/* Level Progress */}
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center text-eco-dark">
                  <Trophy className="h-5 w-5 mr-2" />
                  Level {level}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>{state.tokens}</span>
                    <span>{nextLevelTokens}</span>
                  </div>
                  <Progress value={(state.tokens / nextLevelTokens) * 100} className="h-2" />
                  <div className="text-xs text-muted-foreground text-center">
                    {nextLevelTokens - state.tokens} tokens to next level
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="text-eco-dark">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm">Current Rank</span>
                  <Badge variant="outline">{title}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Streak</span>
                  <Badge className="bg-orange-100 text-orange-800">{state.streakDays} days</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">This Month</span>
                  <Badge className="bg-blue-100 text-blue-800">{monthlyTokens} tokens</Badge>
                </div>
                <Button size="sm" variant="outline" className="w-full mt-2" onClick={handleCheckIn}>
                  Daily Check-in (+2)
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Achievements FIRST */}
            <div className="animate-fade-in-up animate-delay-100">
              <h2 className="text-2xl font-bold text-eco-dark mb-6">Achievements</h2>
              <div className="grid gap-3">
                {achievements.map((achievement, index) => (
                  <Card
                    key={index}
                    className={`border-0 shadow-card transition-all ${
                      achievement.earned ? "bg-green-50 dark:bg-green-950/20" : "opacity-60"
                    }`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-4">
                        <div className={`p-2 rounded-full ${achievement.earned ? "bg-green-200 dark:bg-green-900" : "bg-gray-200 dark:bg-muted"}`}>
                          <Award className={`h-5 w-5 ${achievement.earned ? "text-green-600" : "text-gray-400"}`} />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">{achievement.name}</h3>
                          <p className="text-sm text-muted-foreground">{achievement.description}</p>
                        </div>
                        {achievement.earned && <Badge className="bg-green-100 text-green-800">Earned</Badge>}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Rewards SECOND */}
            <div className="animate-fade-in-up animate-delay-200">
              <h2 className="text-2xl font-bold text-eco-dark mb-6">Redeem Rewards</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {availableRewards.map((reward) => (
                  <Card key={reward.id} className="border-0 shadow-card hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-semibold">{reward.name}</h3>
                        <Badge className={getCategoryColor(reward.category)}>{reward.category}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">{reward.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1">
                          <Coins className="h-4 w-4 text-primary" />
                          <span className="font-semibold">{reward.cost}</span>
                        </div>
                        <Button
                          size="sm"
                          disabled={!reward.inStock || state.tokens < reward.cost}
                          className="bg-gradient-to-r from-primary to-eco-secondary hover:opacity-90"
                          onClick={() => handleRedeem(reward)}
                        >
                          {!reward.inStock ? "Out of Stock" : "Redeem"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Offers THIRD */}
            <div className="animate-fade-in-up animate-delay-300">
              <h2 className="text-2xl font-bold text-eco-dark mb-6">Special Offers</h2>
              <div className="grid gap-4">
                {specialOffers.map((offer, index) => (
                  <Card key={index} className="border-2 border-primary/20 shadow-card">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between flex-wrap gap-4">
                        <div className="flex-1 min-w-[200px]">
                          <h3 className="font-semibold text-lg mb-2">{offer.title}</h3>
                          <p className="text-muted-foreground mb-3">{offer.description}</p>
                          {"progress" in offer && (
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>Progress</span>
                                <span>{Math.round(offer.progress)}%</span>
                              </div>
                              <Progress value={offer.progress} className="h-2" />
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          {"bonus" in offer && <Badge className="bg-yellow-100 text-yellow-800">{offer.bonus}</Badge>}
                          {"expires" in offer && (
                            <Badge variant="outline" className="text-xs">
                              {offer.expires}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Activity Sidebar */}
          <div className="space-y-6 animate-fade-in-up animate-delay-200">
            {/* Earn More Tokens */}
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center text-eco-dark">
                  <Zap className="h-5 w-5 mr-2" />
                  Earn More Tokens
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Report Waste</span>
                  <Badge className="bg-green-100 text-green-800">+10-15</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Collect Waste</span>
                  <Badge className="bg-green-100 text-green-800">+15-60</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Add Photo</span>
                  <Badge className="bg-blue-100 text-blue-800">+5</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Daily Check-in</span>
                  <Badge className="bg-purple-100 text-purple-800">+2</Badge>
                </div>
                <Button className="w-full mt-4 bg-gradient-to-r from-primary to-eco-secondary hover:opacity-90" asChild>
                  <a href="/report">Start Earning</a>
                </Button>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center text-eco-dark">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex justify-between items-start text-sm">
                      <div className="flex-1">
                        <div className="font-medium">{activity.title}</div>
                        <div className="text-muted-foreground text-xs">{timeAgo(activity.timestamp)}</div>
                      </div>
                      {activity.tokens !== 0 && (
                        <Badge className={`ml-2 ${activity.tokens > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                          {activity.tokens > 0 ? "+" : ""}
                          {activity.tokens}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Monthly Goals */}
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center text-eco-dark">
                  <Target className="h-5 w-5 mr-2" />
                  Monthly Goals
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Reports Goal</span>
                    <span>{Math.min(10, state.reports.filter((r) => r.source === "user").length)}/10</span>
                  </div>
                  <Progress value={Math.min(100, (state.reports.filter((r) => r.source === "user").length / 10) * 100)} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Collections Goal</span>
                    <span>{Math.min(5, state.collections.length)}/5</span>
                  </div>
                  <Progress value={Math.min(100, (state.collections.length / 5) * 100)} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Tokens Goal</span>
                    <span>{monthlyTokens}/500</span>
                  </div>
                  <Progress value={Math.min(100, (monthlyTokens / 500) * 100)} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rewards;
