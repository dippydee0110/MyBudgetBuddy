import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Wand2, Lightbulb, Calculator, Bot, Utensils, Film, Car } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface BudgetPrediction {
  predictedIncome: number;
  predictedExpenses: number;
  expectedSurplus: number;
  analysis: string;
  recommendations: string[];
}

interface ExpenseTip {
  category: string;
  currentAmount: number;
  suggestion: string;
  potentialSavings: number;
}

interface ExpenseTips {
  tips: ExpenseTip[];
  totalPotentialSavings: number;
}

interface DebtStrategy {
  strategy: Array<{
    priority: number;
    description: string;
    allocatedAmount: number;
    reasoning: string;
  }>;
  timeline: string;
  interestSaved: string;
  recommendations: string[];
}

export default function AIInsights() {
  const [prediction, setPrediction] = useState<BudgetPrediction | null>(null);
  const [expenseTips, setExpenseTips] = useState<ExpenseTips | null>(null);
  const [debtStrategy, setDebtStrategy] = useState<DebtStrategy | null>(null);
  const [loadingState, setLoadingState] = useState<string | null>(null);
  const { toast } = useToast();

  const predictionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai/budget-prediction");
      return response.json();
    },
    onSuccess: (data) => {
      setPrediction(data);
      setLoadingState(null);
      toast({ title: "Budget prediction generated successfully" });
    },
    onError: () => {
      setLoadingState(null);
      toast({ title: "Failed to generate budget prediction", variant: "destructive" });
    },
  });

  const expenseTipsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai/expense-tips");
      return response.json();
    },
    onSuccess: (data) => {
      setExpenseTips(data);
      setLoadingState(null);
      toast({ title: "Expense reduction tips generated successfully" });
    },
    onError: () => {
      setLoadingState(null);
      toast({ title: "Failed to generate expense tips", variant: "destructive" });
    },
  });

  const debtStrategyMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai/debt-strategy");
      return response.json();
    },
    onSuccess: (data) => {
      setDebtStrategy(data);
      setLoadingState(null);
      toast({ title: "Debt strategy generated successfully" });
    },
    onError: () => {
      setLoadingState(null);
      toast({ title: "Failed to generate debt strategy", variant: "destructive" });
    },
  });

  const handleGeneratePrediction = () => {
    setLoadingState("prediction");
    predictionMutation.mutate();
  };

  const handleGenerateExpenseTips = () => {
    setLoadingState("tips");
    expenseTipsMutation.mutate();
  };

  const handleGenerateDebtStrategy = () => {
    setLoadingState("debt");
    debtStrategyMutation.mutate();
  };

  const getCategoryIcon = (category: string) => {
    const cat = category.toLowerCase();
    if (cat.includes('dining') || cat.includes('food') || cat.includes('restaurant')) {
      return <Utensils className="text-white" size={12} />;
    }
    if (cat.includes('entertainment') || cat.includes('movie') || cat.includes('game')) {
      return <Film className="text-white" size={12} />;
    }
    if (cat.includes('transport') || cat.includes('car') || cat.includes('gas')) {
      return <Car className="text-white" size={12} />;
    }
    return <Lightbulb className="text-white" size={12} />;
  };

  return (
    <>
      {/* AI Budget Prediction */}
      <Card className="bg-white shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">AI Budget Prediction</h2>
            <Button
              onClick={handleGeneratePrediction}
              className="bg-primary hover:bg-primary/90 text-white"
              disabled={loadingState === "prediction"}
            >
              <Wand2 size={16} className="mr-2" />
              {loadingState === "prediction" ? "Generating..." : "Generate"}
            </Button>
          </div>
        </div>

        <CardContent className="p-6">
          {loadingState === "prediction" ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mr-3"></div>
              <span>AI is analyzing your financial data...</span>
            </div>
          ) : prediction ? (
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <Bot className="text-white" size={16} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-2">Next Month Forecast</h3>
                  <p className="text-gray-700 text-sm mb-3">{prediction.analysis}</p>
                  <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                    <div className="bg-white rounded p-3">
                      <div className="text-gray-600">Predicted Income</div>
                      <div className="text-secondary font-semibold">${prediction.predictedIncome.toFixed(2)}</div>
                    </div>
                    <div className="bg-white rounded p-3">
                      <div className="text-gray-600">Predicted Expenses</div>
                      <div className="text-error font-semibold">${prediction.predictedExpenses.toFixed(2)}</div>
                    </div>
                  </div>
                  <div className="p-3 bg-green-100 rounded">
                    <div className="text-gray-700 text-sm">
                      Expected Surplus: <span className="font-semibold text-secondary">${prediction.expectedSurplus.toFixed(2)}</span>
                    </div>
                  </div>
                  {prediction.recommendations.length > 0 && (
                    <div className="mt-3">
                      <h4 className="font-medium text-gray-900 mb-2">Recommendations:</h4>
                      <ul className="text-sm text-gray-700 space-y-1">
                        {prediction.recommendations.map((rec, index) => (
                          <li key={index} className="flex items-start">
                            <span className="text-primary mr-2">•</span>
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Click "Generate" to get AI-powered budget predictions for next month
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expense Reduction Tips */}
      <Card className="bg-white shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Expense Reduction Tips</h2>
            <Button
              onClick={handleGenerateExpenseTips}
              className="bg-warning hover:bg-warning/90 text-white"
              disabled={loadingState === "tips"}
            >
              <Lightbulb size={16} className="mr-2" />
              {loadingState === "tips" ? "Generating..." : "Get Tips"}
            </Button>
          </div>
        </div>

        <CardContent className="p-6">
          {loadingState === "tips" ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 border-4 border-warning border-t-transparent rounded-full animate-spin mr-3"></div>
              <span>AI is analyzing your expenses...</span>
            </div>
          ) : expenseTips ? (
            <div className="space-y-4">
              {expenseTips.tips.map((tip, index) => (
                <div key={index} className="flex items-start space-x-3 p-4 bg-orange-50 rounded-lg">
                  <div className="w-6 h-6 bg-warning rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    {getCategoryIcon(tip.category)}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-1">{tip.category}</h4>
                    <p className="text-gray-700 text-sm mb-2">{tip.suggestion}</p>
                    <div className="text-xs text-warning font-medium">
                      Potential savings: ${tip.potentialSavings.toFixed(2)}/month
                    </div>
                  </div>
                </div>
              ))}
              
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="text-center">
                  <div className="text-gray-700 text-sm">Total potential monthly savings:</div>
                  <div className="text-2xl font-bold text-secondary">${expenseTips.totalPotentialSavings.toFixed(2)}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Click "Get Tips" to receive AI-powered expense reduction suggestions
            </div>
          )}
        </CardContent>
      </Card>

      {/* Debt Paydown Strategy */}
      <Card className="bg-white shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Debt Paydown Strategy</h2>
            <Button
              onClick={handleGenerateDebtStrategy}
              className="bg-primary hover:bg-primary/90 text-white"
              disabled={loadingState === "debt"}
            >
              <Calculator size={16} className="mr-2" />
              {loadingState === "debt" ? "Analyzing..." : "Analyze"}
            </Button>
          </div>
        </div>

        <CardContent className="p-6">
          {loadingState === "debt" ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mr-3"></div>
              <span>AI is creating your debt strategy...</span>
            </div>
          ) : debtStrategy ? (
            <div>
              <div className="bg-purple-50 rounded-lg p-4 mb-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Calculator className="text-white" size={16} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-2">Recommended Strategy</h3>
                    <p className="text-gray-700 text-sm mb-3">
                      Based on your financial situation, here's an optimized approach:
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3 mb-6">
                {debtStrategy.strategy.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">
                        {item.description} (Priority {item.priority})
                      </div>
                      <div className="text-sm text-gray-600">{item.reasoning}</div>
                    </div>
                    <div className="text-primary font-semibold">${item.allocatedAmount.toFixed(2)}/month</div>
                  </div>
                ))}
              </div>
              
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="text-center">
                  <div className="text-gray-700 text-sm mb-1">Timeline to debt-free:</div>
                  <div className="text-xl font-bold text-primary">{debtStrategy.timeline}</div>
                  <div className="text-xs text-gray-600 mt-1">Interest saved: {debtStrategy.interestSaved}</div>
                </div>
              </div>

              {debtStrategy.recommendations.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-medium text-gray-900 mb-2">Additional Recommendations:</h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {debtStrategy.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-primary mr-2">•</span>
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Click "Analyze" to get AI-powered debt paydown strategies
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
