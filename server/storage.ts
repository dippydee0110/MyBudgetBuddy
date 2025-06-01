import {
  users,
  incomeItems,
  expenseItems,
  goals,
  actionPlans,
  type User,
  type UpsertUser,
  type IncomeItem,
  type ExpenseItem,
  type Goal,
  type ActionPlan,
  type InsertIncome,
  type InsertExpense,
  type InsertGoal,
  type InsertActionPlan,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Income operations
  getAllIncome(userId: string): Promise<IncomeItem[]>;
  createIncome(userId: string, income: InsertIncome): Promise<IncomeItem>;
  updateIncome(id: number, userId: string, income: InsertIncome): Promise<IncomeItem>;
  deleteIncome(id: number, userId: string): Promise<void>;

  // Expense operations
  getAllExpenses(userId: string): Promise<ExpenseItem[]>;
  createExpense(userId: string, expense: InsertExpense): Promise<ExpenseItem>;
  updateExpense(id: number, userId: string, expense: InsertExpense): Promise<ExpenseItem>;
  deleteExpense(id: number, userId: string): Promise<void>;

  // Goal operations
  getAllGoals(userId: string): Promise<Goal[]>;
  createGoal(userId: string, goal: InsertGoal): Promise<Goal>;
  updateGoal(id: number, userId: string, goal: InsertGoal): Promise<Goal>;
  deleteGoal(id: number, userId: string): Promise<void>;

  // Action plan operations
  createActionPlan(userId: string, actionPlan: InsertActionPlan): Promise<ActionPlan>;
  getActionPlan(goalId: number, userId: string): Promise<ActionPlan | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Income operations
  async getAllIncome(userId: string): Promise<IncomeItem[]> {
    return await db.select().from(incomeItems).where(eq(incomeItems.userId, userId));
  }

  async createIncome(userId: string, insertIncome: InsertIncome): Promise<IncomeItem> {
    const [income] = await db
      .insert(incomeItems)
      .values({ ...insertIncome, userId })
      .returning();
    return income;
  }

  async updateIncome(id: number, userId: string, insertIncome: InsertIncome): Promise<IncomeItem> {
    const [income] = await db
      .update(incomeItems)
      .set(insertIncome)
      .where(eq(incomeItems.id, id) && eq(incomeItems.userId, userId))
      .returning();
    
    if (!income) {
      throw new Error(`Income item with id ${id} not found`);
    }
    return income;
  }

  async deleteIncome(id: number, userId: string): Promise<void> {
    const result = await db
      .delete(incomeItems)
      .where(eq(incomeItems.id, id) && eq(incomeItems.userId, userId));
    
    if (result.rowCount === 0) {
      throw new Error(`Income item with id ${id} not found`);
    }
  }

  // Expense operations
  async getAllExpenses(userId: string): Promise<ExpenseItem[]> {
    return await db.select().from(expenseItems).where(eq(expenseItems.userId, userId));
  }

  async createExpense(userId: string, insertExpense: InsertExpense): Promise<ExpenseItem> {
    const [expense] = await db
      .insert(expenseItems)
      .values({ ...insertExpense, userId })
      .returning();
    return expense;
  }

  async updateExpense(id: number, userId: string, insertExpense: InsertExpense): Promise<ExpenseItem> {
    const [expense] = await db
      .update(expenseItems)
      .set(insertExpense)
      .where(eq(expenseItems.id, id) && eq(expenseItems.userId, userId))
      .returning();
    
    if (!expense) {
      throw new Error(`Expense item with id ${id} not found`);
    }
    return expense;
  }

  async deleteExpense(id: number, userId: string): Promise<void> {
    const result = await db
      .delete(expenseItems)
      .where(eq(expenseItems.id, id) && eq(expenseItems.userId, userId));
    
    if (result.rowCount === 0) {
      throw new Error(`Expense item with id ${id} not found`);
    }
  }

  // Goal operations
  async getAllGoals(userId: string): Promise<Goal[]> {
    return await db.select().from(goals).where(eq(goals.userId, userId));
  }

  async createGoal(userId: string, insertGoal: InsertGoal): Promise<Goal> {
    const [goal] = await db
      .insert(goals)
      .values({ ...insertGoal, userId })
      .returning();
    return goal;
  }

  async updateGoal(id: number, userId: string, insertGoal: InsertGoal): Promise<Goal> {
    const [goal] = await db
      .update(goals)
      .set({ ...insertGoal, updatedAt: new Date() })
      .where(eq(goals.id, id) && eq(goals.userId, userId))
      .returning();
    
    if (!goal) {
      throw new Error(`Goal with id ${id} not found`);
    }
    return goal;
  }

  async deleteGoal(id: number, userId: string): Promise<void> {
    const result = await db
      .delete(goals)
      .where(eq(goals.id, id) && eq(goals.userId, userId));
    
    if (result.rowCount === 0) {
      throw new Error(`Goal with id ${id} not found`);
    }
  }

  // Action plan operations
  async createActionPlan(userId: string, insertActionPlan: InsertActionPlan): Promise<ActionPlan> {
    const [actionPlan] = await db
      .insert(actionPlans)
      .values({ ...insertActionPlan, userId })
      .returning();
    return actionPlan;
  }

  async getActionPlan(goalId: number, userId: string): Promise<ActionPlan | undefined> {
    const [actionPlan] = await db
      .select()
      .from(actionPlans)
      .where(eq(actionPlans.goalId, goalId) && eq(actionPlans.userId, userId));
    return actionPlan;
  }
}

export const storage = new DatabaseStorage();
