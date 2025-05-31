import { pgTable, text, serial, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const incomeItems = pgTable("income_items", {
  id: serial("id").primaryKey(),
  description: text("description").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
});

export const expenseItems = pgTable("expense_items", {
  id: serial("id").primaryKey(),
  description: text("description").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
});

export const insertIncomeSchema = createInsertSchema(incomeItems).omit({
  id: true,
});

export const insertExpenseSchema = createInsertSchema(expenseItems).omit({
  id: true,
});

export type InsertIncome = z.infer<typeof insertIncomeSchema>;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type IncomeItem = typeof incomeItems.$inferSelect;
export type ExpenseItem = typeof expenseItems.$inferSelect;
