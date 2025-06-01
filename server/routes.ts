import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertIncomeSchema, insertExpenseSchema } from "@shared/schema";
import { z } from "zod";
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Income routes
  app.get("/api/income", async (req, res) => {
    try {
      const income = await storage.getAllIncome();
      res.json(income);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch income items" });
    }
  });

  app.post("/api/income", async (req, res) => {
    try {
      const validatedData = insertIncomeSchema.parse(req.body);
      const income = await storage.createIncome(validatedData);
      res.status(201).json(income);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create income item" });
      }
    }
  });

  app.put("/api/income/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertIncomeSchema.parse(req.body);
      const income = await storage.updateIncome(id, validatedData);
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

  app.delete("/api/income/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteIncome(id);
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
  app.get("/api/expenses", async (req, res) => {
    try {
      const expenses = await storage.getAllExpenses();
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch expense items" });
    }
  });

  app.post("/api/expenses", async (req, res) => {
    try {
      const validatedData = insertExpenseSchema.parse(req.body);
      const expense = await storage.createExpense(validatedData);
      res.status(201).json(expense);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create expense item" });
      }
    }
  });

  app.put("/api/expenses/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertExpenseSchema.parse(req.body);
      const expense = await storage.updateExpense(id, validatedData);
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

  app.delete("/api/expenses/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteExpense(id);
      res.status(204).send();
    } catch (error) {
      if (error.message.includes("not found")) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to delete expense item" });
      }
    }
  });

  // AI Insights routes
  app.post("/api/ai/budget-prediction", async (req, res) => {
    try {
      const income = await storage.getAllIncome();
      const expenses = await storage.getAllExpenses();
      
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

      // the newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025
      const response = await anthropic.messages.create({
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
        model: 'claude-3-7-sonnet-20250219',
        system: "You are a financial advisor AI. Analyze the provided financial data and provide budget predictions and recommendations in JSON format."
      });

      const prediction = JSON.parse(response.content[0].type === 'text' ? response.content[0].text : '');
      res.json(prediction);
    } catch (error) {
      console.error("AI prediction error:", error);
      res.status(500).json({ message: "Failed to generate budget prediction" });
    }
  });

  app.post("/api/ai/expense-tips", async (req, res) => {
    try {
      const expenses = await storage.getAllExpenses();
      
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

      // the newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025
      const response = await anthropic.messages.create({
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
        model: 'claude-3-7-sonnet-20250219',
        system: "You are a financial advisor AI specializing in expense reduction. Provide practical, actionable tips for reducing expenses in JSON format."
      });

      const tips = JSON.parse(response.content[0].type === 'text' ? response.content[0].text : '');
      res.json(tips);
    } catch (error) {
      console.error("AI expense tips error:", error);
      res.status(500).json({ message: "Failed to generate expense reduction tips" });
    }
  });

  app.post("/api/ai/debt-strategy", async (req, res) => {
    try {
      const income = await storage.getAllIncome();
      const expenses = await storage.getAllExpenses();
      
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

      // the newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025
      const response = await anthropic.messages.create({
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
        model: 'claude-3-7-sonnet-20250219',
        system: "You are a financial advisor AI specializing in debt management. Provide practical debt paydown strategies in JSON format."
      });

      const strategy = JSON.parse(response.content[0].type === 'text' ? response.content[0].text : '');
      res.json(strategy);
    } catch (error) {
      console.error("AI debt strategy error:", error);
      res.status(500).json({ message: "Failed to generate debt paydown strategy" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
