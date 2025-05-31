import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Edit, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { IncomeItem, InsertIncome } from "@shared/schema";

export default function IncomeManager() {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ description: "", amount: "" });
  const { toast } = useToast();

  const { data: income = [], isLoading } = useQuery<IncomeItem[]>({
    queryKey: ["/api/income"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertIncome) => {
      await apiRequest("POST", "/api/income", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/income"] });
      setShowForm(false);
      setFormData({ description: "", amount: "" });
      toast({ title: "Income added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add income", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: InsertIncome }) => {
      await apiRequest("PUT", `/api/income/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/income"] });
      setEditingId(null);
      setFormData({ description: "", amount: "" });
      toast({ title: "Income updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update income", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/income/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/income"] });
      toast({ title: "Income deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete income", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description || !formData.amount) return;

    const data: InsertIncome = {
      description: formData.description,
      amount: formData.amount,
    };

    if (editingId) {
      updateMutation.mutate({ id: editingId, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (item: IncomeItem) => {
    setEditingId(item.id);
    setFormData({ description: item.description, amount: item.amount });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ description: "", amount: "" });
  };

  return (
    <Card className="bg-white shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Monthly Income</h2>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-secondary hover:bg-secondary/90 text-white"
          >
            <Plus size={16} className="mr-2" />
            Add Income
          </Button>
        </div>
      </div>

      {/* Income Form */}
      {showForm && (
        <div className="p-6 border-b border-gray-200">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Income Source
              </Label>
              <Input
                id="description"
                type="text"
                placeholder="e.g., Salary, Freelance, etc."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                Amount ($)
              </Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
              />
            </div>
            <div className="md:col-span-2 flex justify-end space-x-3 mt-4">
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-secondary hover:bg-secondary/90 text-white"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {editingId ? 'Update' : 'Save'} Income
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Income List */}
      <CardContent className="p-6">
        {isLoading ? (
          <div className="text-center py-4">Loading income items...</div>
        ) : income.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            No income sources added yet. Click "Add Income" to get started.
          </div>
        ) : (
          <div className="space-y-3">
            {income.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                <div className="flex-1">
                  <span className="text-gray-900 font-medium">{item.description}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-secondary font-semibold">${parseFloat(item.amount).toFixed(2)}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(item)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <Edit size={16} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteMutation.mutate(item.id)}
                    className="text-gray-400 hover:text-error"
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
