import { incomeItems, expenseItems, type IncomeItem, type ExpenseItem, type InsertIncome, type InsertExpense } from "@shared/schema";

export interface IStorage {
  // Income operations
  getAllIncome(): Promise<IncomeItem[]>;
  createIncome(income: InsertIncome): Promise<IncomeItem>;
  updateIncome(id: number, income: InsertIncome): Promise<IncomeItem>;
  deleteIncome(id: number): Promise<void>;

  // Expense operations
  getAllExpenses(): Promise<ExpenseItem[]>;
  createExpense(expense: InsertExpense): Promise<ExpenseItem>;
  updateExpense(id: number, expense: InsertExpense): Promise<ExpenseItem>;
  deleteExpense(id: number): Promise<void>;
}

export class MemStorage implements IStorage {
  private incomeItems: Map<number, IncomeItem>;
  private expenseItems: Map<number, ExpenseItem>;
  private currentIncomeId: number;
  private currentExpenseId: number;

  constructor() {
    this.incomeItems = new Map();
    this.expenseItems = new Map();
    this.currentIncomeId = 1;
    this.currentExpenseId = 1;
  }

  // Income operations
  async getAllIncome(): Promise<IncomeItem[]> {
    return Array.from(this.incomeItems.values());
  }

  async createIncome(insertIncome: InsertIncome): Promise<IncomeItem> {
    const id = this.currentIncomeId++;
    const income: IncomeItem = { 
      id, 
      description: insertIncome.description,
      amount: insertIncome.amount 
    };
    this.incomeItems.set(id, income);
    return income;
  }

  async updateIncome(id: number, insertIncome: InsertIncome): Promise<IncomeItem> {
    const existingIncome = this.incomeItems.get(id);
    if (!existingIncome) {
      throw new Error(`Income item with id ${id} not found`);
    }
    
    const updatedIncome: IncomeItem = {
      id,
      description: insertIncome.description,
      amount: insertIncome.amount
    };
    this.incomeItems.set(id, updatedIncome);
    return updatedIncome;
  }

  async deleteIncome(id: number): Promise<void> {
    if (!this.incomeItems.has(id)) {
      throw new Error(`Income item with id ${id} not found`);
    }
    this.incomeItems.delete(id);
  }

  // Expense operations
  async getAllExpenses(): Promise<ExpenseItem[]> {
    return Array.from(this.expenseItems.values());
  }

  async createExpense(insertExpense: InsertExpense): Promise<ExpenseItem> {
    const id = this.currentExpenseId++;
    const expense: ExpenseItem = { 
      id, 
      description: insertExpense.description,
      amount: insertExpense.amount 
    };
    this.expenseItems.set(id, expense);
    return expense;
  }

  async updateExpense(id: number, insertExpense: InsertExpense): Promise<ExpenseItem> {
    const existingExpense = this.expenseItems.get(id);
    if (!existingExpense) {
      throw new Error(`Expense item with id ${id} not found`);
    }
    
    const updatedExpense: ExpenseItem = {
      id,
      description: insertExpense.description,
      amount: insertExpense.amount
    };
    this.expenseItems.set(id, updatedExpense);
    return updatedExpense;
  }

  async deleteExpense(id: number): Promise<void> {
    if (!this.expenseItems.has(id)) {
      throw new Error(`Expense item with id ${id} not found`);
    }
    this.expenseItems.delete(id);
  }
}

export const storage = new MemStorage();
