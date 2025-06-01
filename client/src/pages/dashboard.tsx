import { Settings, UserCircle, ChartLine, LogOut, Target } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FinancialSummary from "@/components/financial-summary";
import IncomeManager from "@/components/income-manager";
import ExpenseManager from "@/components/expense-manager";
import AIInsights from "@/components/ai-insights";
import GoalPlanner from "@/components/goal-planner";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <ChartLine className="text-white" size={20} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">MyBudgetBuddy</h1>
                <p className="text-sm text-gray-600">Welcome back, {user?.firstName || user?.email}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.location.href = '/api/logout'}
                className="text-gray-600 hover:text-gray-900"
              >
                <LogOut size={16} className="mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Financial Summary Cards */}
        <FinancialSummary />

        {/* Main Content Tabs */}
        <Tabs defaultValue="budget" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="budget">Budget & Expenses</TabsTrigger>
            <TabsTrigger value="goals">Goal Planner</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="budget" className="space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              <div className="space-y-6">
                <IncomeManager />
                <ExpenseManager />
              </div>
              <div className="space-y-6">
                <AIInsights />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="goals" className="space-y-6">
            <GoalPlanner />
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <AIInsights />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
