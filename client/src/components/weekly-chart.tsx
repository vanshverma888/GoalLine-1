import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function WeeklyChart() {
  const [period, setPeriod] = useState("7");

  // Calculate start date based on period
  const getStartDate = () => {
    const date = new Date();
    date.setDate(date.getDate() - (parseInt(period) - 1));
    date.setHours(0, 0, 0, 0);
    return date;
  };

  const { data: weeklyStats, isLoading } = useQuery({
    queryKey: ["/api/analytics/weekly", getStartDate().toISOString()],
    refetchInterval: 30000,
  });

  const periods = [
    { value: "7", label: "7 Days" },
    { value: "30", label: "30 Days" },
    { value: "90", label: "90 Days" },
  ];

  const getMaxHours = () => {
    if (!weeklyStats || weeklyStats.length === 0) return 10;
    return Math.max(...weeklyStats.map((day: any) => day.hours), 5);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric' 
    });
  };

  const maxHours = getMaxHours();

  return (
    <Card className="mb-8" data-testid="card-weekly-chart">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Progress Overview</CardTitle>
          <div className="flex space-x-2">
            {periods.map((p) => (
              <Button
                key={p.value}
                variant={period === p.value ? "default" : "outline"}
                size="sm"
                onClick={() => setPeriod(p.value)}
                className={period === p.value ? "bg-primary text-primary-foreground" : ""}
                data-testid={`button-period-${p.value}`}
              >
                {p.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-64 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : !weeklyStats || weeklyStats.length === 0 ? (
          <div className="h-64 flex items-center justify-center">
            <p className="text-muted-foreground">No data available for the selected period</p>
          </div>
        ) : (
          <div className="h-64">
            {/* Simple bar chart implementation */}
            <div className="flex items-end justify-between h-full space-x-2 px-4">
              {weeklyStats.map((day: any, index: number) => {
                const height = maxHours > 0 ? (day.hours / maxHours) * 100 : 0;
                
                return (
                  <div key={day.date} className="flex flex-col items-center flex-1">
                    <div className="flex-1 flex items-end w-full">
                      <div
                        className="w-full bg-primary rounded-t transition-all duration-500 min-h-[4px]"
                        style={{ height: `${Math.max(height, 2)}%` }}
                        data-testid={`bar-${index}`}
                      />
                    </div>
                    <div className="mt-2 text-xs text-muted-foreground text-center">
                      <div>{formatDate(day.date)}</div>
                      <div className="font-mono">{day.hours.toFixed(1)}h</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
