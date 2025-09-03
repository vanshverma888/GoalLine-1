import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, Clock, Trophy, BarChart3 } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary/90 to-secondary">
      <div className="container mx-auto px-4 py-16 text-center">
        {/* Hero Section */}
        <div className="max-w-4xl mx-auto mb-16">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg">
            <Target className="w-10 h-10 text-primary" />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            GoalTracker
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-2xl mx-auto">
            Track your daily goals, compete with others, and achieve greatness through consistent progress
          </p>
          
          <Button 
            size="lg" 
            className="bg-white text-primary hover:bg-white/90 text-lg px-8 py-4 rounded-xl shadow-lg"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-login"
          >
            Get Started - Sign In
          </Button>
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
          <Card className="bg-white/10 backdrop-blur border-white/20 text-white">
            <CardContent className="p-6 text-center">
              <Clock className="w-12 h-12 mx-auto mb-4 text-accent" />
              <h3 className="text-xl font-semibold mb-2">Time Tracking</h3>
              <p className="text-white/80">
                Track your study hours with precision and see your daily progress
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur border-white/20 text-white">
            <CardContent className="p-6 text-center">
              <Target className="w-12 h-12 mx-auto mb-4 text-accent" />
              <h3 className="text-xl font-semibold mb-2">Goal Setting</h3>
              <p className="text-white/80">
                Set daily, weekly, and monthly goals to stay focused and motivated
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur border-white/20 text-white">
            <CardContent className="p-6 text-center">
              <Trophy className="w-12 h-12 mx-auto mb-4 text-accent" />
              <h3 className="text-xl font-semibold mb-2">Leaderboards</h3>
              <p className="text-white/80">
                Compete with others in your field - GATE, UPSC, and more
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur border-white/20 text-white">
            <CardContent className="p-6 text-center">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 text-accent" />
              <h3 className="text-xl font-semibold mb-2">Analytics</h3>
              <p className="text-white/80">
                Visualize your progress with detailed charts and insights
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <div className="mt-16 max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Transform Your Study Habits?
          </h2>
          <p className="text-white/90 mb-8">
            Join thousands of students who are achieving their goals with GoalTracker
          </p>
          
          <Button 
            size="lg" 
            className="bg-secondary text-white hover:bg-secondary/90 text-lg px-8 py-4 rounded-xl shadow-lg"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-get-started"
          >
            Start Your Journey Today
          </Button>
        </div>
      </div>
    </div>
  );
}
