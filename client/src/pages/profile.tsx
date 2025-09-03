import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { User, Trophy, Target, Clock, Zap } from "lucide-react";

export default function Profile() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [profileData, setProfileData] = useState({
    goalCategory: "",
    dailyTargetHours: "8",
  });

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

  // Set initial profile data when user loads
  useEffect(() => {
    if (user) {
      setProfileData({
        goalCategory: user.goalCategory || "",
        dailyTargetHours: user.dailyTargetHours || "8",
      });
    }
  }, [user]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("PATCH", "/api/profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !isAuthenticated) return null;

  const handleUpdateProfile = () => {
    if (!profileData.goalCategory || !profileData.dailyTargetHours) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    updateProfileMutation.mutate({
      goalCategory: profileData.goalCategory,
      dailyTargetHours: profileData.dailyTargetHours,
    });
  };

  const getInitials = (userData: any) => {
    if (userData?.firstName && userData?.lastName) {
      return `${userData.firstName[0]}${userData.lastName[0]}`.toUpperCase();
    }
    if (userData?.firstName) {
      return userData.firstName.slice(0, 2).toUpperCase();
    }
    if (userData?.email) {
      return userData.email.slice(0, 2).toUpperCase();
    }
    return "U";
  };

  const getLevelProgress = () => {
    const currentXP = user?.totalExperience || 0;
    const currentLevel = user?.currentLevel || 1;
    const xpForCurrentLevel = (currentLevel - 1) * 1000;
    const xpForNextLevel = currentLevel * 1000;
    const progressXP = currentXP - xpForCurrentLevel;
    const neededXP = xpForNextLevel - xpForCurrentLevel;
    return (progressXP / neededXP) * 100;
  };

  const categories = [
    "GATE Preparation",
    "UPSC Preparation", 
    "Software Development",
    "Fitness Goals",
    "Language Learning",
    "Other"
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-8" data-testid="text-page-title">Profile Settings</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile Overview */}
        <Card data-testid="card-profile-overview">
          <CardHeader>
            <CardTitle>Profile Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 mb-6">
              <Avatar className="w-20 h-20">
                <AvatarImage src={user?.profileImageUrl} />
                <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                  {getInitials(user)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-xl font-semibold" data-testid="text-user-name">
                  {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email || 'User'}
                </h3>
                <p className="text-muted-foreground" data-testid="text-user-email">
                  {user?.email}
                </p>
              </div>
            </div>

            {/* Level & Experience */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Trophy className="w-5 h-5 text-accent" />
                  <span className="font-semibold">Level {user?.currentLevel || 1}</span>
                </div>
                <Badge variant="outline" data-testid="text-user-experience">
                  {user?.totalExperience || 0} XP
                </Badge>
              </div>
              
              <div className="w-full bg-border rounded-full h-3">
                <div 
                  className="bg-accent h-3 rounded-full transition-all duration-500"
                  style={{ width: `${getLevelProgress()}%` }}
                  data-testid="progress-bar-level"
                />
              </div>
              <p className="text-sm text-muted-foreground">
                {1000 - ((user?.totalExperience || 0) % 1000)} XP to next level
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="text-center p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  <Zap className="w-5 h-5 text-warning" />
                </div>
                <div className="text-2xl font-bold" data-testid="text-user-streak">
                  {user?.streak || 0}
                </div>
                <p className="text-sm text-muted-foreground">Day Streak</p>
              </div>
              
              <div className="text-center p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <div className="text-2xl font-bold" data-testid="text-daily-target">
                  {user?.dailyTargetHours || 8}h
                </div>
                <p className="text-sm text-muted-foreground">Daily Target</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Settings */}
        <Card data-testid="card-profile-settings">
          <CardHeader>
            <CardTitle>Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="goalCategory">Goal Category *</Label>
                <Select 
                  value={profileData.goalCategory} 
                  onValueChange={(value) => setProfileData({ ...profileData, goalCategory: value })}
                >
                  <SelectTrigger data-testid="select-goal-category">
                    <SelectValue placeholder="Select your primary goal category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="dailyTargetHours">Daily Target Hours *</Label>
                <Input
                  id="dailyTargetHours"
                  type="number"
                  step="0.5"
                  min="1"
                  max="24"
                  value={profileData.dailyTargetHours}
                  onChange={(e) => setProfileData({ ...profileData, dailyTargetHours: e.target.value })}
                  placeholder="8"
                  data-testid="input-daily-target"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Set your daily study/work hour target
                </p>
              </div>

              <Button 
                onClick={handleUpdateProfile} 
                className="w-full"
                disabled={updateProfileMutation.isPending}
                data-testid="button-update-profile"
              >
                {updateProfileMutation.isPending ? "Updating..." : "Update Profile"}
              </Button>
            </div>

            {/* Achievement Hints */}
            <div className="mt-6 p-4 bg-accent/10 rounded-lg">
              <h4 className="font-semibold mb-2 flex items-center">
                <Target className="w-4 h-4 mr-2 text-accent" />
                Level Up Tips
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Complete daily goals: +100 XP</li>
                <li>• Maintain streak: +50 XP per day</li>
                <li>• Reach weekly targets: +500 XP</li>
                <li>• Rank in top 10 leaderboard: +200 XP</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}