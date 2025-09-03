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
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Calendar, CalendarDays, CalendarRange, Edit, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Goals() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: "",
    description: "",
    targetHours: "",
    type: "daily" as "daily" | "weekly" | "monthly",
    category: "",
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

  const { data: goals, isLoading: goalsLoading } = useQuery({
    queryKey: ["/api/goals"],
    enabled: isAuthenticated,
  });

  const createGoalMutation = useMutation({
    mutationFn: async (goalData: any) => {
      await apiRequest("POST", "/api/goals", goalData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      setIsDialogOpen(false);
      setNewGoal({
        title: "",
        description: "",
        targetHours: "",
        type: "daily",
        category: "",
      });
      toast({
        title: "Goal Created",
        description: "Your new goal has been created successfully!",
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
        description: "Failed to create goal. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteGoalMutation = useMutation({
    mutationFn: async (goalId: string) => {
      await apiRequest("DELETE", `/api/goals/${goalId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({
        title: "Goal Deleted",
        description: "Goal has been deleted successfully!",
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
        description: "Failed to delete goal. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !isAuthenticated) return null;

  const handleCreateGoal = () => {
    if (!newGoal.title || !newGoal.targetHours || !newGoal.category) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createGoalMutation.mutate({
      title: newGoal.title,
      description: newGoal.description,
      targetHours: newGoal.targetHours,
      type: newGoal.type,
      category: newGoal.category,
    });
  };

  const getProgressPercentage = (completed: string, target: string) => {
    const completedNum = parseFloat(completed || "0");
    const targetNum = parseFloat(target);
    return Math.min((completedNum / targetNum) * 100, 100);
  };

  const getStatusBadge = (goal: any) => {
    const progress = getProgressPercentage(goal.completedHours, goal.targetHours);
    if (progress >= 100) return <Badge className="bg-success text-white">Completed</Badge>;
    if (progress >= 50) return <Badge className="bg-warning text-white">In Progress</Badge>;
    return <Badge variant="secondary">Started</Badge>;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "daily": return <Calendar className="w-4 h-4" />;
      case "weekly": return <CalendarDays className="w-4 h-4" />;
      case "monthly": return <CalendarRange className="w-4 h-4" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  const dailyGoals = Array.isArray(goals) ? goals.filter((goal: any) => goal.type === "daily") : [];
  const weeklyGoals = Array.isArray(goals) ? goals.filter((goal: any) => goal.type === "weekly") : [];
  const monthlyGoals = Array.isArray(goals) ? goals.filter((goal: any) => goal.type === "monthly") : [];

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold" data-testid="text-page-title">Goal Management</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90" data-testid="button-new-goal">
              <Plus className="w-4 h-4 mr-2" />
              New Goal
            </Button>
          </DialogTrigger>
          <DialogContent data-testid="dialog-new-goal">
            <DialogHeader>
              <DialogTitle>Create New Goal</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                  placeholder="e.g., Study Data Structures"
                  data-testid="input-goal-title"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newGoal.description}
                  onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                  placeholder="Optional description..."
                  data-testid="input-goal-description"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="targetHours">Target Hours *</Label>
                  <Input
                    id="targetHours"
                    type="number"
                    step="0.5"
                    value={newGoal.targetHours}
                    onChange={(e) => setNewGoal({ ...newGoal, targetHours: e.target.value })}
                    placeholder="3"
                    data-testid="input-target-hours"
                  />
                </div>
                <div>
                  <Label htmlFor="type">Type *</Label>
                  <Select value={newGoal.type} onValueChange={(value: "daily" | "weekly" | "monthly") => setNewGoal({ ...newGoal, type: value })}>
                    <SelectTrigger data-testid="select-goal-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="category">Category *</Label>
                <Select value={newGoal.category} onValueChange={(value) => setNewGoal({ ...newGoal, category: value })}>
                  <SelectTrigger data-testid="select-goal-category">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GATE Preparation">GATE Preparation</SelectItem>
                    <SelectItem value="UPSC Preparation">UPSC Preparation</SelectItem>
                    <SelectItem value="Software Development">Software Development</SelectItem>
                    <SelectItem value="Fitness Goals">Fitness Goals</SelectItem>
                    <SelectItem value="Language Learning">Language Learning</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={handleCreateGoal} 
                className="w-full"
                disabled={createGoalMutation.isPending}
                data-testid="button-create-goal"
              >
                {createGoalMutation.isPending ? "Creating..." : "Create Goal"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Goal Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Daily Goals */}
        <Card data-testid="card-daily-goals">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-primary" />
              <span>Daily Goals</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {goalsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-muted/30 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : dailyGoals.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No daily goals yet</p>
            ) : (
              <div className="space-y-3">
                {dailyGoals.map((goal: any) => (
                  <div key={goal.id} className="p-3 bg-muted/30 rounded-lg" data-testid={`goal-${goal.id}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm" data-testid={`text-goal-title-${goal.id}`}>
                        {goal.title}
                      </span>
                      <div className="flex items-center space-x-1">
                        {getStatusBadge(goal)}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteGoalMutation.mutate(goal.id)}
                          className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                          data-testid={`button-delete-${goal.id}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground mb-2">
                      {parseFloat(goal.completedHours || "0").toFixed(1)}h / {parseFloat(goal.targetHours).toFixed(1)}h
                    </div>
                    <div className="w-full bg-border rounded-full h-2">
                      <div 
                        className="bg-success h-2 rounded-full progress-bar transition-all duration-500"
                        style={{ width: `${getProgressPercentage(goal.completedHours, goal.targetHours)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Weekly Goals */}
        <Card data-testid="card-weekly-goals">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CalendarDays className="w-5 h-5 text-secondary" />
              <span>Weekly Goals</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {goalsLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="h-16 bg-muted/30 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : weeklyGoals.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No weekly goals yet</p>
            ) : (
              <div className="space-y-3">
                {weeklyGoals.map((goal: any) => (
                  <div key={goal.id} className="p-3 bg-muted/30 rounded-lg" data-testid={`goal-${goal.id}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm" data-testid={`text-goal-title-${goal.id}`}>
                        {goal.title}
                      </span>
                      <div className="flex items-center space-x-1">
                        {getStatusBadge(goal)}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteGoalMutation.mutate(goal.id)}
                          className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                          data-testid={`button-delete-${goal.id}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground mb-2">
                      {parseFloat(goal.completedHours || "0").toFixed(1)}h / {parseFloat(goal.targetHours).toFixed(1)}h
                    </div>
                    <div className="w-full bg-border rounded-full h-2">
                      <div 
                        className="bg-secondary h-2 rounded-full progress-bar transition-all duration-500"
                        style={{ width: `${getProgressPercentage(goal.completedHours, goal.targetHours)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Monthly Goals */}
        <Card data-testid="card-monthly-goals">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CalendarRange className="w-5 h-5 text-accent" />
              <span>Monthly Goals</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {goalsLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="h-16 bg-muted/30 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : monthlyGoals.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No monthly goals yet</p>
            ) : (
              <div className="space-y-3">
                {monthlyGoals.map((goal: any) => (
                  <div key={goal.id} className="p-3 bg-muted/30 rounded-lg" data-testid={`goal-${goal.id}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm" data-testid={`text-goal-title-${goal.id}`}>
                        {goal.title}
                      </span>
                      <div className="flex items-center space-x-1">
                        {getStatusBadge(goal)}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteGoalMutation.mutate(goal.id)}
                          className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                          data-testid={`button-delete-${goal.id}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground mb-2">
                      {parseFloat(goal.completedHours || "0").toFixed(1)}h / {parseFloat(goal.targetHours).toFixed(1)}h
                    </div>
                    <div className="w-full bg-border rounded-full h-2">
                      <div 
                        className="bg-accent h-2 rounded-full progress-bar transition-all duration-500"
                        style={{ width: `${getProgressPercentage(goal.completedHours, goal.targetHours)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
