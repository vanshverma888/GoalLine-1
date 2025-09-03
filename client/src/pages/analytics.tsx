import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Target, Medal } from "lucide-react";

export default function Analytics() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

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

  const { data: achievements, isLoading: achievementsLoading } = useQuery({
    queryKey: ["/api/achievements"],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) return null;

  const getAchievementIcon = (type: string) => {
    switch (type) {
      case "streak": return <Trophy className="w-6 h-6 text-accent" />;
      case "goal_completion": return <Target className="w-6 h-6 text-success" />;
      case "leaderboard_rank": return <Medal className="w-6 h-6 text-primary" />;
      default: return <Trophy className="w-6 h-6 text-accent" />;
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (hours < 1) return "Just now";
    if (hours < 24) return `${hours} hours ago`;
    if (days === 1) return "Yesterday";
    return `${days} days ago`;
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-8" data-testid="text-page-title">Analytics & Insights</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Monthly Progress Placeholder */}
        <Card data-testid="card-monthly-progress">
          <CardHeader>
            <CardTitle>Monthly Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center bg-muted/20 rounded-lg">
              <p className="text-muted-foreground">Chart will be implemented with Chart.js</p>
            </div>
          </CardContent>
        </Card>

        {/* Time Distribution Placeholder */}
        <Card data-testid="card-time-distribution">
          <CardHeader>
            <CardTitle>Time Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center bg-muted/20 rounded-lg">
              <p className="text-muted-foreground">Pie chart will show category breakdown</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Achievement Timeline */}
      <Card data-testid="card-achievements">
        <CardHeader>
          <CardTitle>Recent Achievements</CardTitle>
        </CardHeader>
        <CardContent>
          {achievementsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center space-x-4 p-4 bg-muted/30 rounded-lg animate-pulse">
                  <div className="w-12 h-12 bg-muted rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-1/3" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </div>
                  <div className="h-3 bg-muted rounded w-20" />
                </div>
              ))}
            </div>
          ) : !achievements || achievements.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No achievements yet. Keep working towards your goals!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {achievements.map((achievement: any) => (
                <div 
                  key={achievement.id} 
                  className="flex items-center space-x-4 p-4 bg-muted/30 rounded-lg"
                  data-testid={`achievement-${achievement.id}`}
                >
                  <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center">
                    {getAchievementIcon(achievement.type)}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold" data-testid={`text-achievement-title-${achievement.id}`}>
                      {achievement.title}
                    </div>
                    <div className="text-sm text-muted-foreground" data-testid={`text-achievement-description-${achievement.id}`}>
                      {achievement.description}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground" data-testid={`text-achievement-date-${achievement.id}`}>
                    {formatTimeAgo(achievement.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
