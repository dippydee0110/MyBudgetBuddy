import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertIncomeSchema, insertExpenseSchema, insertGoalSchema } from "@shared/schema";
import { z } from "zod";
import OpenAI from "openai";
import { setupAuth, isAuthenticated } from "./replitAuth";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  // Income routes
  app.get("/api/income", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const income = await storage.getAllIncome(userId);
      res.json(income);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch income items" });
    }
  });

  app.post("/api/income", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertIncomeSchema.parse(req.body);
      const income = await storage.createIncome(userId, validatedData);
      res.status(201).json(income);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create income item" });
      }
    }
  });

  app.put("/api/income/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const validatedData = insertIncomeSchema.parse(req.body);
      const income = await storage.updateIncome(id, userId, validatedData);
      res.json(income);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input data", errors: error.errors });
      } else if (error.message.includes("not found")) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to update income item" });
      }
    }
  });

  app.delete("/api/income/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      await storage.deleteIncome(id, userId);
      res.status(204).send();
    } catch (error) {
      if (error.message.includes("not found")) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to delete income item" });
      }
    }
  });

  // Expense routes
  app.get("/api/expenses", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const expenses = await storage.getAllExpenses(userId);
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch expense items" });
    }
  });

  app.post("/api/expenses", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertExpenseSchema.parse(req.body);
      const expense = await storage.createExpense(userId, validatedData);
      res.status(201).json(expense);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create expense item" });
      }
    }
  });

  app.put("/api/expenses/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const validatedData = insertExpenseSchema.parse(req.body);
      const expense = await storage.updateExpense(id, userId, validatedData);
      res.json(expense);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input data", errors: error.errors });
      } else if (error.message.includes("not found")) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to update expense item" });
      }
    }
  });

  app.delete("/api/expenses/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      await storage.deleteExpense(id, userId);
      res.status(204).send();
    } catch (error) {
      if (error.message.includes("not found")) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to delete expense item" });
      }
    }
  });

  // Goal routes
  app.get("/api/goals", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const goals = await storage.getAllGoals(userId);
      res.json(goals);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log("Goal creation request body:", JSON.stringify(req.body, null, 2));
      const validatedData = insertGoalSchema.parse(req.body);
      const goal = await storage.createGoal(userId, validatedData);
      res.status(201).json(goal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.log("Goal validation errors:", JSON.stringify(error.errors, null, 2));
        res.status(400).json({ message: "Invalid input data", errors: error.errors });
      } else {
        console.error("Goal creation error:", error);
        res.status(500).json({ message: "Failed to create goal" });
      }
    }
  });

  app.put("/api/goals/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const validatedData = insertGoalSchema.parse(req.body);
      const goal = await storage.updateGoal(id, userId, validatedData);
      res.json(goal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input data", errors: error.errors });
      } else if ((error as Error).message.includes("not found")) {
        res.status(404).json({ message: (error as Error).message });
      } else {
        res.status(500).json({ message: "Failed to update goal" });
      }
    }
  });

  app.delete("/api/goals/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      await storage.deleteGoal(id, userId);
      res.status(204).send();
    } catch (error) {
      if ((error as Error).message.includes("not found")) {
        res.status(404).json({ message: (error as Error).message });
      } else {
        res.status(500).json({ message: "Failed to delete goal" });
      }
    }
  });

  // AI Action Plan route
  app.post("/api/goals/:id/action-plan", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const goalId = parseInt(req.params.id);
      
      // Get user's financial data
      const income = await storage.getAllIncome(userId);
      const expenses = await storage.getAllExpenses(userId);
      const goals = await storage.getAllGoals(userId);
      const goal = goals.find(g => g.id === goalId);
      
      if (!goal) {
        return res.status(404).json({ message: "Goal not found" });
      }
      
      const totalIncome = income.reduce((sum, item) => sum + parseFloat(item.amount), 0);
      const totalExpenses = expenses.reduce((sum, item) => sum + parseFloat(item.amount), 0);
      const surplus = totalIncome - totalExpenses;
      
      const prompt = `Based on the following financial situation and goal, create a detailed action plan in JSON format:

Goal: ${goal.title}
Goal Description: ${goal.description}
Target Amount: $${goal.targetAmount || 'Not specified'}
Target Date: ${goal.targetDate || 'Not specified'}

Current Financial Situation:
Monthly Income: $${totalIncome}
Monthly Expenses: $${totalExpenses}
Monthly Surplus: $${surplus}

Income Sources: ${income.map(i => `${i.description}: $${i.amount}`).join(', ')}
Expense Categories: ${expenses.map(e => `${e.description}: $${e.amount}`).join(', ')}

Please provide a JSON response with the following structure:
{
  "actionPlan": {
    "summary": "Brief overview of the strategy",
    "steps": [
      {
        "step": number,
        "title": "string",
        "description": "string",
        "timeframe": "string",
        "estimatedSavings": number
      }
    ],
    "budgetAdjustments": [
      {
        "category": "string",
        "currentAmount": number,
        "recommendedAmount": number,
        "reasoning": "string"
      }
    ],
    "affiliatedProducts": [
      {
        "category": "string",
        "productType": "string",
        "benefit": "string",
        "estimatedValue": "string"
      }
    ],
    "timeline": "string",
    "successMetrics": ["array of metrics to track progress"]
  }
}`;

      // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a financial advisor AI specializing in goal-based financial planning. Create detailed, actionable plans that include specific product recommendations for achieving financial goals. Respond with JSON format only."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" }
      });

      const actionPlanData = JSON.parse(response.choices[0].message.content || '{}');
      
      // Save the action plan to database
      const actionPlan = await storage.createActionPlan(userId, {
        goalId,
        planData: actionPlanData
      });
      
      res.json(actionPlan);
    } catch (error) {
      console.error("AI action plan error:", error);
      res.status(500).json({ message: "Failed to generate action plan" });
    }
  });

  app.get("/api/goals/:id/action-plan", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const goalId = parseInt(req.params.id);
      const actionPlan = await storage.getActionPlan(goalId, userId);
      
      if (!actionPlan) {
        return res.status(404).json({ message: "Action plan not found" });
      }
      
      res.json(actionPlan);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch action plan" });
    }
  });

  // AI Insights routes
  app.post("/api/ai/budget-prediction", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const income = await storage.getAllIncome(userId);
      const expenses = await storage.getAllExpenses(userId);
      
      const totalIncome = income.reduce((sum, item) => sum + parseFloat(item.amount), 0);
      const totalExpenses = expenses.reduce((sum, item) => sum + parseFloat(item.amount), 0);
      
      const prompt = `Based on the following financial data, provide a budget prediction for next month in JSON format:

Income items: ${income.map(i => `${i.description}: $${i.amount}`).join(', ')}
Expense items: ${expenses.map(e => `${e.description}: $${e.amount}`).join(', ')}

Total monthly income: $${totalIncome}
Total monthly expenses: $${totalExpenses}
Current surplus/deficit: $${totalIncome - totalExpenses}

Please provide a JSON response with the following structure:
{
  "predictedIncome": number,
  "predictedExpenses": number,
  "expectedSurplus": number,
  "analysis": "string explaining the prediction",
  "recommendations": ["array of specific recommendations"]
}`;

      // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a financial advisor AI. Analyze the provided financial data and provide budget predictions and recommendations in JSON format."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" }
      });

      const prediction = JSON.parse(response.choices[0].message.content || '{}');
      res.json(prediction);
    } catch (error) {
      console.error("AI prediction error:", error);
      res.status(500).json({ message: "Failed to generate budget prediction" });
    }
  });

  app.post("/api/ai/expense-tips", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const expenses = await storage.getAllExpenses(userId);
      
      const prompt = `Based on the following monthly expenses, provide specific tips for reducing costs in JSON format:

Expenses: ${expenses.map(e => `${e.description}: $${e.amount}`).join(', ')}

Please provide a JSON response with the following structure:
{
  "tips": [
    {
      "category": "string (expense category)",
      "currentAmount": number,
      "suggestion": "string (specific actionable tip)",
      "potentialSavings": number
    }
  ],
  "totalPotentialSavings": number
}`;

      // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a financial advisor AI specializing in expense reduction. Provide practical, actionable tips for reducing expenses in JSON format."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" }
      });

      const tips = JSON.parse(response.choices[0].message.content || '{}');
      res.json(tips);
    } catch (error) {
      console.error("AI expense tips error:", error);
      res.status(500).json({ message: "Failed to generate expense reduction tips" });
    }
  });

  app.post("/api/ai/debt-strategy", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const income = await storage.getAllIncome(userId);
      const expenses = await storage.getAllExpenses(userId);
      
      const totalIncome = income.reduce((sum, item) => sum + parseFloat(item.amount), 0);
      const totalExpenses = expenses.reduce((sum, item) => sum + parseFloat(item.amount), 0);
      const surplus = totalIncome - totalExpenses;
      
      const prompt = `Based on the following financial situation, provide a debt paydown strategy in JSON format:

Monthly surplus available: $${surplus}
Total monthly income: $${totalIncome}
Total monthly expenses: $${totalExpenses}

Please provide a JSON response with the following structure:
{
  "strategy": [
    {
      "priority": number,
      "description": "string (what to focus on)",
      "allocatedAmount": number,
      "reasoning": "string (why this priority)"
    }
  ],
  "timeline": "string (estimated time to become debt-free)",
  "interestSaved": "string (estimated interest savings)",
  "recommendations": ["array of specific recommendations"]
}`;

      // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a financial advisor AI specializing in debt management. Provide practical debt paydown strategies in JSON format."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" }
      });

      const strategy = JSON.parse(response.choices[0].message.content || '{}');
      res.json(strategy);
    } catch (error) {
      console.error("AI debt strategy error:", error);
      res.status(500).json({ message: "Failed to generate debt paydown strategy" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
