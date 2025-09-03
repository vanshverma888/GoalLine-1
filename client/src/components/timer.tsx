import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, Pause, Square } from "lucide-react";

export default function Timer() {
  const { toast } = useToast();
  const [selectedGoalId, setSelectedGoalId] = useState<string>("");
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const { data: goals } = useQuery({
    queryKey: ["/api/goals"],
  });

  const { data: activeSession, refetch: refetchActiveSession } = useQuery({
    queryKey: ["/api/timer/active"],
    refetchInterval: 5000,
  });

  const startTimerMutation = useMutation({
    mutationFn: async (goalId: string) => {
      await apiRequest("POST", "/api/timer/start", { goalId });
    },
    onSuccess: () => {
      setIsRunning(true);
      refetchActiveSession();
      toast({
        title: "Timer Started",
        description: "Your session has begun!",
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
        description: "Failed to start timer.",
        variant: "destructive",
      });
    },
  });

  const stopTimerMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/timer/stop");
    },
    onSuccess: () => {
      setIsRunning(false);
      setElapsedTime(0);
      refetchActiveSession();
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/daily"] });
      toast({
        title: "Session Completed",
        description: "Your progress has been saved!",
        className: "bg-success text-white",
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
        description: "Failed to stop timer.",
        variant: "destructive",
      });
    },
  });

  // Update elapsed time and running state based on active session
  useEffect(() => {
    if (activeSession) {
      setIsRunning(true);
      setSelectedGoalId(activeSession.goalId || "");
      
      const startTime = new Date(activeSession.startTime).getTime();
      const updateElapsed = () => {
        const now = Date.now();
        const elapsed = Math.floor((now - startTime) / 1000);
        setElapsedTime(elapsed);
      };
      
      updateElapsed();
      const interval = setInterval(updateElapsed, 1000);
      
      return () => clearInterval(interval);
    } else {
      setIsRunning(false);
      setElapsedTime(0);
    }
  }, [activeSession]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    if (!selectedGoalId) {
      toast({
        title: "Select a Goal",
        description: "Please select a goal before starting the timer.",
        variant: "destructive",
      });
      return;
    }
    startTimerMutation.mutate(selectedGoalId);
  };

  const handleStop = () => {
    stopTimerMutation.mutate();
  };

  const dailyGoals = goals?.filter((goal: any) => goal.type === 'daily' && goal.status === 'active') || [];

  return (
    <Card data-testid="card-timer">
      <CardHeader>
        <CardTitle>Active Timer</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center mb-6">
          <div className="text-5xl font-mono font-bold mb-2" data-testid="text-timer-display">
            {formatTime(elapsedTime)}
          </div>
          <p className="text-muted-foreground">Current Session</p>
        </div>

        <div className="space-y-4">
          <Select 
            value={selectedGoalId} 
            onValueChange={setSelectedGoalId}
            disabled={isRunning}
          >
            <SelectTrigger data-testid="select-timer-goal">
              <SelectValue placeholder="Select a goal to track" />
            </SelectTrigger>
            <SelectContent>
              {dailyGoals.length === 0 ? (
                <div className="p-2 text-sm text-muted-foreground">
                  No active daily goals found
                </div>
              ) : (
                dailyGoals.map((goal: any) => (
                  <SelectItem key={goal.id} value={goal.id}>
                    {goal.title}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          
          <div className="flex space-x-3">
            {!isRunning ? (
              <Button 
                onClick={handleStart}
                disabled={startTimerMutation.isPending || !selectedGoalId}
                className="flex-1 bg-success hover:bg-success/90 text-white"
                data-testid="button-start-timer"
              >
                <Play className="w-4 h-4 mr-2" />
                {startTimerMutation.isPending ? "Starting..." : "Start"}
              </Button>
            ) : (
              <>
                <Button 
                  variant="outline"
                  className="flex-1"
                  disabled
                  data-testid="button-pause-timer"
                >
                  <Pause className="w-4 h-4 mr-2" />
                  Pause
                </Button>
                <Button 
                  onClick={handleStop}
                  disabled={stopTimerMutation.isPending}
                  className="flex-1 bg-destructive hover:bg-destructive/90 text-white"
                  data-testid="button-stop-timer"
                >
                  <Square className="w-4 h-4 mr-2" />
                  {stopTimerMutation.isPending ? "Stopping..." : "Stop"}
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
