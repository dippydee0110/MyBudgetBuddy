import { useQuery } from "@tanstack/react-query";
import { ArrowUp, ArrowDown, Scale } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { IncomeItem, ExpenseItem } from "@shared/schema";

export default function FinancialSummary() {
  const { data: income = [] } = useQuery<IncomeItem[]>({
    queryKey: ["/api/income"],
  });

  const { data: expenses = [] } = useQuery<ExpenseItem[]>({
    queryKey: ["/api/expenses"],
  });

  const totalIncome = income.reduce((sum, item) => sum + parseFloat(item.amount), 0);
  const totalExpenses = expenses.reduce((sum, item) => sum + parseFloat(item.amount), 0);
  const netBalance = totalIncome - totalExpenses;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* Monthly Income Card */}
      <Card className="bg-white shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Monthly Income</h3>
            <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
              <ArrowUp className="text-secondary" size={20} />
            </div>
          </div>
          <div className="text-3xl font-bold text-secondary mb-2">
            ${totalIncome.toFixed(2)}
          </div>
          <p className="text-sm text-gray-600">
            {income.length} income {income.length === 1 ? 'source' : 'sources'}
          </p>
        </CardContent>
      </Card>

      {/* Monthly Expenses Card */}
      <Card className="bg-white shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Monthly Expenses</h3>
            <div className="w-10 h-10 bg-error/10 rounded-lg flex items-center justify-center">
              <ArrowDown className="text-error" size={20} />
            </div>
          </div>
          <div className="text-3xl font-bold text-error mb-2">
            ${totalExpenses.toFixed(2)}
          </div>
          <p className="text-sm text-gray-600">
            {expenses.length} expense {expenses.length === 1 ? 'category' : 'categories'}
          </p>
        </CardContent>
      </Card>

      {/* Net Balance Card */}
      <Card className="bg-white shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Net Balance</h3>
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Scale className="text-primary" size={20} />
            </div>
          </div>
          <div className={`text-3xl font-bold mb-2 ${netBalance >= 0 ? 'text-secondary' : 'text-error'}`}>
            {netBalance >= 0 ? '+' : ''}${netBalance.toFixed(2)}
          </div>
          <p className="text-sm text-gray-600">
            {netBalance >= 0 ? 'Available for savings' : 'Budget deficit'}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
