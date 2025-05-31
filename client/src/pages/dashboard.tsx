import { Settings, UserCircle, ChartLine } from "lucide-react";
import FinancialSummary from "@/components/financial-summary";
import IncomeManager from "@/components/income-manager";
import ExpenseManager from "@/components/expense-manager";
import AIInsights from "@/components/ai-insights";

export default function Dashboard() {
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
                <p className="text-sm text-gray-600">AI-Powered Personal Finance</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-gray-600 hover:text-gray-900 transition-colors">
                <Settings size={20} />
              </button>
              <button className="text-gray-600 hover:text-gray-900 transition-colors">
                <UserCircle size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Financial Summary Cards */}
        <FinancialSummary />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Left Column: Income & Expense Management */}
          <div className="space-y-6">
            <IncomeManager />
            <ExpenseManager />
          </div>

          {/* Right Column: AI Insights */}
          <div className="space-y-6">
            <AIInsights />
          </div>
        </div>
      </div>
    </div>
  );
}
