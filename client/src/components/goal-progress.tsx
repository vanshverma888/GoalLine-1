import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface Goal {
  id: string;
  title: string;
  targetHours: string;
  completedHours: string;
  status: string;
}

interface GoalProgressProps {
  goals: Goal[];
  isLoading: boolean;
}

export default function GoalProgress({ goals, isLoading }: GoalProgressProps) {
  const getProgressPercentage = (completed: string, target: string) => {
    const completedNum = parseFloat(completed || "0");
    const targetNum = parseFloat(target);
    return Math.min((completedNum / targetNum) * 100, 100);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return "bg-success";
    if (percentage >= 75) return "bg-primary";
    if (percentage >= 50) return "bg-warning";
    return "bg-muted";
  };

  const getStatusIndicator = (percentage: number) => {
    if (percentage >= 100) return "bg-success";
    if (percentage > 0) return "bg-warning";
    return "bg-border";
  };

  return (
    <Card data-testid="card-goal-progress">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Today's Goals</CardTitle>
          <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
            <Plus className="w-4 h-4 mr-1" />
            Add Goal
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 bg-muted/30 rounded-lg animate-pulse">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-muted rounded-full" />
                    <div className="h-4 bg-muted rounded w-32" />
                  </div>
                  <div className="h-3 bg-muted rounded w-16" />
                </div>
                <div className="w-full bg-muted rounded-full h-2" />
              </div>
            ))}
          </div>
        ) : goals.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No daily goals set for today.</p>
            <p className="text-sm text-muted-foreground mt-1">Create your first goal to get started!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {goals.map((goal) => {
              const percentage = getProgressPercentage(goal.completedHours, goal.targetHours);
              
              return (
                <div key={goal.id} className="p-4 bg-muted/30 rounded-lg" data-testid={`goal-progress-${goal.id}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${getStatusIndicator(percentage)}`} />
                      <span className="font-medium" data-testid={`text-goal-title-${goal.id}`}>
                        {goal.title}
                      </span>
                    </div>
                    <span className="text-sm text-muted-foreground" data-testid={`text-goal-time-${goal.id}`}>
                      {parseFloat(goal.completedHours || "0").toFixed(1)}h / {parseFloat(goal.targetHours).toFixed(1)}h
                    </span>
                  </div>
                  <div className="w-full bg-border rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full progress-bar transition-all duration-500 ${getProgressColor(percentage)}`}
                      style={{ width: `${percentage}%` }}
                      data-testid={`progress-bar-${goal.id}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
