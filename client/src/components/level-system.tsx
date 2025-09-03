import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, Zap, Target } from "lucide-react";

interface LevelSystemProps {
  user: any;
  compact?: boolean;
}

export default function LevelSystem({ user, compact = false }: LevelSystemProps) {
  const currentLevel = user?.currentLevel || 1;
  const totalExperience = user?.totalExperience || 0;
  const streak = user?.streak || 0;

  const getLevelProgress = () => {
    const xpForCurrentLevel = (currentLevel - 1) * 1000;
    const xpForNextLevel = currentLevel * 1000;
    const progressXP = totalExperience - xpForCurrentLevel;
    const neededXP = xpForNextLevel - xpForCurrentLevel;
    return Math.min((progressXP / neededXP) * 100, 100);
  };

  const getXPToNextLevel = () => {
    return 1000 - (totalExperience % 1000);
  };

  const getLevelTitle = (level: number) => {
    if (level >= 50) return "Master";
    if (level >= 25) return "Expert";
    if (level >= 10) return "Advanced";
    if (level >= 5) return "Intermediate";
    return "Beginner";
  };

  const getLevelColor = (level: number) => {
    if (level >= 50) return "bg-purple-500";
    if (level >= 25) return "bg-yellow-500";
    if (level >= 10) return "bg-blue-500";
    if (level >= 5) return "bg-green-500";
    return "bg-gray-500";
  };

  if (compact) {
    return (
      <Card className="bg-gradient-to-r from-primary/10 to-accent/10" data-testid="card-level-compact">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getLevelColor(currentLevel)}`}>
                <Trophy className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="font-bold" data-testid="text-level-compact">
                  Level {currentLevel}
                </div>
                <div className="text-xs text-muted-foreground">
                  {getLevelTitle(currentLevel)}
                </div>
              </div>
            </div>
            <Badge variant="outline" className="bg-accent/20">
              {totalExperience} XP
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="w-full bg-border rounded-full h-2">
              <div 
                className="bg-accent h-2 rounded-full transition-all duration-500"
                style={{ width: `${getLevelProgress()}%` }}
                data-testid="progress-bar-level-compact"
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{getXPToNextLevel()} XP to next level</span>
              <div className="flex items-center space-x-1">
                <Zap className="w-3 h-3 text-warning" />
                <span>{streak} day streak</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5" data-testid="card-level-full">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getLevelColor(currentLevel)}`}>
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-2xl font-bold" data-testid="text-level-full">
                Level {currentLevel}
              </div>
              <div className="text-muted-foreground">
                {getLevelTitle(currentLevel)}
              </div>
            </div>
          </div>
          <Badge variant="secondary" className="text-lg px-3 py-1">
            {totalExperience} XP
          </Badge>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span>Progress to Level {currentLevel + 1}</span>
            <span>{Math.round(getLevelProgress())}%</span>
          </div>
          <div className="w-full bg-border rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-accent to-primary h-3 rounded-full transition-all duration-1000"
              style={{ width: `${getLevelProgress()}%` }}
              data-testid="progress-bar-level-full"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            {getXPToNextLevel()} XP needed for next level
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center justify-center mb-1">
              <Zap className="w-4 h-4 text-warning" />
            </div>
            <div className="font-bold" data-testid="text-streak-full">
              {streak}
            </div>
            <div className="text-xs text-muted-foreground">Day Streak</div>
          </div>
          
          <div className="text-center p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center justify-center mb-1">
              <Star className="w-4 h-4 text-accent" />
            </div>
            <div className="font-bold" data-testid="text-total-xp">
              {totalExperience}
            </div>
            <div className="text-xs text-muted-foreground">Total XP</div>
          </div>
          
          <div className="text-center p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center justify-center mb-1">
              <Target className="w-4 h-4 text-primary" />
            </div>
            <div className="font-bold" data-testid="text-daily-target-hours">
              {user?.dailyTargetHours || 8}h
            </div>
            <div className="text-xs text-muted-foreground">Daily Target</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}