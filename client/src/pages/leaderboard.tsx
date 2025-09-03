import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award } from "lucide-react";

export default function Leaderboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState("GATE Preparation");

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

  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery({
    queryKey: ["/api/leaderboard", selectedCategory],
    enabled: isAuthenticated,
    refetchInterval: 60000, // Refresh every minute
  });

  if (isLoading || !isAuthenticated) return null;

  const categories = [
    "GATE Preparation",
    "UPSC Preparation", 
    "Software Development",
    "Fitness Goals",
    "Language Learning",
    "Other"
  ];

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Award className="w-5 h-5 text-orange-500" />;
    return null;
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return "bg-yellow-500 text-white";
    if (rank === 2) return "bg-gray-400 text-white";
    if (rank === 3) return "bg-orange-500 text-white";
    return "bg-muted text-muted-foreground";
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const isCurrentUser = (userId: string) => user?.id === userId;

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-4" data-testid="text-page-title">Leaderboard</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              onClick={() => setSelectedCategory(category)}
              className={selectedCategory === category ? "bg-primary text-primary-foreground" : ""}
              data-testid={`button-category-${category.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {category}
            </Button>
          ))}
          <Button
            variant={selectedCategory === "" ? "default" : "outline"}
            onClick={() => setSelectedCategory("")}
            className={selectedCategory === "" ? "bg-primary text-primary-foreground" : ""}
            data-testid="button-category-all"
          >
            All Categories
          </Button>
        </div>
      </div>

      {/* Leaderboard Table */}
      <Card data-testid="card-leaderboard">
        <CardHeader>
          <CardTitle>
            Today's Top Performers - {selectedCategory || "All Categories"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {leaderboardLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center space-x-4 p-4 bg-muted/30 rounded-lg animate-pulse">
                  <div className="w-8 h-8 bg-muted rounded-full" />
                  <div className="w-10 h-10 bg-muted rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-1/4" />
                    <div className="h-3 bg-muted rounded w-1/6" />
                  </div>
                  <div className="h-4 bg-muted rounded w-16" />
                  <div className="h-4 bg-muted rounded w-16" />
                  <div className="h-4 bg-muted rounded w-16" />
                </div>
              ))}
            </div>
          ) : !leaderboard || leaderboard.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No data available for this category yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Header */}
              <div className="grid grid-cols-12 gap-4 p-4 text-sm font-semibold text-muted-foreground border-b">
                <div className="col-span-1">Rank</div>
                <div className="col-span-4">User</div>
                <div className="col-span-2">Hours Today</div>
                <div className="col-span-2">Streak</div>
                <div className="col-span-3">Total Points</div>
              </div>

              {/* Leaderboard entries */}
              {leaderboard.map((entry: any, index: number) => (
                <div
                  key={entry.user.id}
                  className={`grid grid-cols-12 gap-4 p-4 rounded-lg transition-colors hover:bg-muted/30 ${
                    isCurrentUser(entry.user.id) ? "bg-primary/5 border border-primary/20" : ""
                  }`}
                  data-testid={`row-user-${entry.user.id}`}
                >
                  <div className="col-span-1 flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${getRankBadge(entry.rank)}`}>
                      {getRankIcon(entry.rank) || entry.rank}
                    </div>
                  </div>
                  
                  <div className="col-span-4 flex items-center space-x-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={entry.user.profileImageUrl} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                        {getInitials(entry.user.firstName ? `${entry.user.firstName} ${entry.user.lastName || ''}` : entry.user.email || 'U')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium" data-testid={`text-username-${entry.user.id}`}>
                        {entry.user.firstName ? `${entry.user.firstName} ${entry.user.lastName || ''}` : entry.user.email}
                        {isCurrentUser(entry.user.id) && (
                          <Badge variant="secondary" className="ml-2 text-xs">You</Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {entry.user.goalCategory || "General"}
                      </div>
                    </div>
                  </div>
                  
                  <div className="col-span-2 flex items-center">
                    <span className="font-mono font-semibold text-success" data-testid={`text-hours-${entry.user.id}`}>
                      {entry.todayHours.toFixed(1)}h
                    </span>
                  </div>
                  
                  <div className="col-span-2 flex items-center">
                    <span className="text-accent font-semibold" data-testid={`text-streak-${entry.user.id}`}>
                      {entry.streak} days
                    </span>
                  </div>
                  
                  <div className="col-span-3 flex items-center">
                    <span className="font-semibold" data-testid={`text-points-${entry.user.id}`}>
                      {entry.totalPoints.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* User's position if not in top results */}
      {leaderboard && user && !leaderboard.some((entry: any) => isCurrentUser(entry.user.id)) && (
        <Card className="mt-6 border-primary/20">
          <CardContent className="p-4">
            <div className="text-center text-sm text-muted-foreground">
              Your current position will be shown here once you start tracking time today.
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
