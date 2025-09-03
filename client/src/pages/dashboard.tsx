import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, Target, Flame, Award } from "lucide-react";
import GoalProgress from "@/components/goal-progress";
import Timer from "@/components/timer";
import WeeklyChart from "@/components/weekly-chart";
import LevelSystem from "@/components/level-system";

export default function Dashboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: dailyStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/analytics/daily"],
    enabled: isAuthenticated,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: goals, isLoading: goalsLoading } = useQuery({
    queryKey: ["/api/goals"],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) return null;

  const todayGoals = Array.isArray(goals) ? goals.filter((goal: any) => goal.type === 'daily' && goal.status === 'active') : [];
  const stats = dailyStats || { totalHours: 0, completedGoals: 0, totalGoals: 0, streak: 0 };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Welcome Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">
          Welcome back, {user?.firstName || 'there'}! 👋
        </h2>
        <p className="text-muted-foreground">
          Here's your progress for today, {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="dashboard-card" data-testid="card-hours-today">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xs bg-success/10 text-success px-2 py-1 rounded-full">
                Today
              </span>
            </div>
            <div className="text-2xl font-bold mb-1 stat-number" data-testid="text-hours-today">
              {statsLoading ? "..." : `${(stats?.totalHours || 0).toFixed(1)}h`}
            </div>
            <p className="text-muted-foreground text-sm">Hours Today</p>
          </CardContent>
        </Card>

        <Card className="dashboard-card" data-testid="card-goals-completed">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Target className="w-5 h-5 text-secondary" />
              </div>
              <span className="text-xs bg-success/10 text-success px-2 py-1 rounded-full">
                {(stats?.completedGoals || 0)}/{(stats?.totalGoals || 0)}
              </span>
            </div>
            <div className="text-2xl font-bold mb-1 stat-number" data-testid="text-goals-percentage">
              {statsLoading ? "..." : `${(stats?.totalGoals || 0) > 0 ? Math.round(((stats?.completedGoals || 0) / (stats?.totalGoals || 0)) * 100) : 0}%`}
            </div>
            <p className="text-muted-foreground text-sm">Goals Completed</p>
          </CardContent>
        </Card>

        <Card className="dashboard-card" data-testid="card-streak">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                <Flame className="w-5 h-5 text-accent" />
              </div>
              <span className="text-xs bg-warning/10 text-warning px-2 py-1 rounded-full">
                {(stats?.streak || 0)} days
              </span>
            </div>
            <div className="text-2xl font-bold mb-1 stat-number" data-testid="text-streak">
              {statsLoading ? "..." : (stats?.streak || 0)}
            </div>
            <p className="text-muted-foreground text-sm">Day Streak</p>
          </CardContent>
        </Card>

        <Card className="dashboard-card" data-testid="card-rank">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-destructive/10 rounded-lg flex items-center justify-center">
                <Award className="w-5 h-5 text-destructive" />
              </div>
              <span className="text-xs bg-success/10 text-success px-2 py-1 rounded-full">
                Rank
              </span>
            </div>
            <div className="text-2xl font-bold mb-1 stat-number" data-testid="text-rank">
              #--
            </div>
            <p className="text-muted-foreground text-sm">Global Rank</p>
          </CardContent>
        </Card>
      </div>

      {/* Level System */}
      <div className="mb-8">
        <LevelSystem user={user} compact={true} />
      </div>

      {/* Today's Goals Progress & Timer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <GoalProgress goals={todayGoals} isLoading={goalsLoading} />
        <Timer />
      </div>

      {/* Weekly Progress Chart */}
      <WeeklyChart />
    </div>
  );
}
