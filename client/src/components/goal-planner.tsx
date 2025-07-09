import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Target, Calendar, DollarSign, Bot, Edit, Trash2, Wand2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Goal, InsertGoal, ActionPlan } from "@shared/schema";

interface ActionPlanData {
  actionPlan: {
    summary: string;
    steps: Array<{
      step: number;
      title: string;
      description: string;
      timeframe: string;
      estimatedSavings: number;
    }>;
    budgetAdjustments: Array<{
      category: string;
      currentAmount: number;
      recommendedAmount: number;
      reasoning: string;
    }>;
    affiliatedProducts: Array<{
      category: string;
      productType: string;
      benefit: string;
      estimatedValue: string;
    }>;
    timeline: string;
    successMetrics: string[];
  };
}

export default function GoalPlanner() {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [actionPlan, setActionPlan] = useState<ActionPlan | null>(null);
  const [loadingActionPlan, setLoadingActionPlan] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    targetAmount: "",
    targetDate: "",
  });
  const { toast } = useToast();

  const { data: goals = [], isLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertGoal) => {
      await apiRequest("POST", "/api/goals", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      setShowForm(false);
      setFormData({ title: "", description: "", targetAmount: "", targetDate: "" });
      toast({ title: "Goal created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create goal", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: InsertGoal }) => {
      await apiRequest("PUT", `/api/goals/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      setEditingId(null);
      setFormData({ title: "", description: "", targetAmount: "", targetDate: "" });
      toast({ title: "Goal updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update goal", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/goals/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      setSelectedGoal(null);
      setActionPlan(null);
      toast({ title: "Goal deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete goal", variant: "destructive" });
    },
  });

  const generateActionPlan = async (goalId: number) => {
    setLoadingActionPlan(true);
    try {
      const response = await apiRequest("POST", `/api/goals/${goalId}/action-plan`);
      const result = await response.json();
      setActionPlan(result);
      toast({ title: "Action plan generated successfully" });
    } catch (error) {
      toast({ title: "Failed to generate action plan", variant: "destructive" });
    } finally {
      setLoadingActionPlan(false);
    }
  };

  const loadActionPlan = async (goalId: number) => {
    try {
      const response = await apiRequest("GET", `/api/goals/${goalId}/action-plan`);
      const result = await response.json();
      setActionPlan(result);
    } catch (error) {
      setActionPlan(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) return;

    const data: InsertGoal = {
      title: formData.title,
      description: formData.description,
      targetAmount: formData.targetAmount && formData.targetAmount.trim() !== "" ? formData.targetAmount : null,
      targetDate: formData.targetDate && formData.targetDate.trim() !== "" ? new Date(formData.targetDate) : null,
    };

    if (editingId) {
      updateMutation.mutate({ id: editingId, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (goal: Goal) => {
    setEditingId(goal.id);
    setFormData({
      title: goal.title,
      description: goal.description,
      targetAmount: goal.targetAmount || "",
      targetDate: goal.targetDate ? new Date(goal.targetDate).toISOString().split('T')[0] : "",
    });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ title: "", description: "", targetAmount: "", targetDate: "" });
  };

  const handleSelectGoal = (goal: Goal) => {
    setSelectedGoal(goal);
    loadActionPlan(goal.id);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
      {/* Goals Management */}
      <Card className="bg-white shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Financial Goals</h2>
            <Button
              onClick={() => setShowForm(true)}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              <Plus size={16} className="mr-2" />
              Add Goal
            </Button>
          </div>
        </div>

        {/* Goal Form */}
        {showForm && (
          <div className="p-6 border-b border-gray-200">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Goal Title
                </Label>
                <Input
                  id="title"
                  type="text"
                  placeholder="e.g., Emergency Fund, Vacation, New Car"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </Label>
                <Textarea
                  id="description"
                  placeholder="Describe your goal in natural language..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="targetAmount" className="block text-sm font-medium text-gray-700 mb-2">
                    Target Amount ($)
                  </Label>
                  <Input
                    id="targetAmount"
                    type="number"
                    step="0.01"
                    placeholder="Optional"
                    value={formData.targetAmount}
                    onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="targetDate" className="block text-sm font-medium text-gray-700 mb-2">
                    Target Date
                  </Label>
                  <Input
                    id="targetDate"
                    type="date"
                    value={formData.targetDate}
                    onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-4">
                <Button type="button" variant="outline" onClick={handleCancel}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-primary hover:bg-primary/90 text-white"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {editingId ? 'Update' : 'Create'} Goal
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Goals List */}
        <CardContent className="p-6">
          {isLoading ? (
            <div className="text-center py-4">Loading goals...</div>
          ) : goals.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Target className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <p>No goals created yet. Set your first financial goal to get started!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {goals.map((goal) => (
                <div 
                  key={goal.id} 
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedGoal?.id === goal.id ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleSelectGoal(goal)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 mb-1">{goal.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">{goal.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        {goal.targetAmount && (
                          <div className="flex items-center">
                            <DollarSign size={12} className="mr-1" />
                            ${parseFloat(goal.targetAmount).toLocaleString()}
                          </div>
                        )}
                        {goal.targetDate && (
                          <div className="flex items-center">
                            <Calendar size={12} className="mr-1" />
                            {new Date(goal.targetDate).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(goal);
                        }}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <Edit size={14} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteMutation.mutate(goal.id);
                        }}
                        className="text-gray-400 hover:text-error"
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Plan */}
      <Card className="bg-white shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">AI Action Plan</h2>
            {selectedGoal && (
              <Button
                onClick={() => generateActionPlan(selectedGoal.id)}
                className="bg-secondary hover:bg-secondary/90 text-white"
                disabled={loadingActionPlan}
              >
                <Wand2 size={16} className="mr-2" />
                {loadingActionPlan ? "Generating..." : "Generate Plan"}
              </Button>
            )}
          </div>
        </div>

        <CardContent className="p-6">
          {!selectedGoal ? (
            <div className="text-center py-8 text-gray-500">
              <Bot className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <p>Select a goal to generate an AI-powered action plan</p>
            </div>
          ) : loadingActionPlan ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 border-4 border-secondary border-t-transparent rounded-full animate-spin mr-3"></div>
              <span>AI is creating your personalized action plan...</span>
            </div>
          ) : actionPlan ? (
            <div className="space-y-6">
              <div className="bg-green-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Goal: {selectedGoal.title}</h3>
                <p className="text-sm text-gray-700 mb-3">{(actionPlan.planData as ActionPlanData).actionPlan.summary}</p>
                <div className="text-sm text-secondary font-medium">
                  Timeline: {(actionPlan.planData as ActionPlanData).actionPlan.timeline}
                </div>
              </div>

              {/* Action Steps */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Action Steps</h4>
                <div className="space-y-3">
                  {(actionPlan.planData as ActionPlanData).actionPlan.steps.map((step, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                      <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0">
                        {step.step}
                      </div>
                      <div className="flex-1">
                        <h5 className="font-medium text-gray-900 mb-1">{step.title}</h5>
                        <p className="text-sm text-gray-700 mb-2">{step.description}</p>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>Timeline: {step.timeframe}</span>
                          <span>Potential savings: ${step.estimatedSavings}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Budget Adjustments */}
              {(actionPlan.planData as ActionPlanData).actionPlan.budgetAdjustments.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Recommended Budget Adjustments</h4>
                  <div className="space-y-2">
                    {(actionPlan.planData as ActionPlanData).actionPlan.budgetAdjustments.map((adjustment, index) => (
                      <div key={index} className="p-3 bg-orange-50 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-gray-900">{adjustment.category}</span>
                          <span className="text-sm text-gray-600">
                            ${adjustment.currentAmount} → ${adjustment.recommendedAmount}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700">{adjustment.reasoning}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Affiliated Products */}
              {(actionPlan.planData as ActionPlanData).actionPlan.affiliatedProducts.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Recommended Products & Services</h4>
                  <div className="space-y-3">
                    {(actionPlan.planData as ActionPlanData).actionPlan.affiliatedProducts.map((product, index) => (
                      <div key={index} className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h5 className="font-medium text-gray-900 mb-1">{product.category}</h5>
                            <p className="text-sm text-gray-700 mb-2">{product.benefit}</p>
                            <span className="text-xs font-medium text-purple-600">{product.productType}</span>
                          </div>
                          <div className="text-sm text-gray-600">{product.estimatedValue}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Success Metrics */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Success Metrics</h4>
                <ul className="space-y-1">
                  {(actionPlan.planData as ActionPlanData).actionPlan.successMetrics.map((metric, index) => (
                    <li key={index} className="flex items-start text-sm text-gray-700">
                      <span className="text-secondary mr-2">•</span>
                      {metric}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>Click "Generate Plan" to create an AI-powered action plan for {selectedGoal.title}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}