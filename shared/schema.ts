import { pgTable, text, serial, decimal, varchar, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for authentication
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User accounts table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique().notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const incomeItems = pgTable("income_items", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  description: text("description").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const expenseItems = pgTable("expense_items", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  description: text("description").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const goals = pgTable("goals", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  targetAmount: decimal("target_amount", { precision: 10, scale: 2 }),
  targetDate: timestamp("target_date"),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active, completed, paused
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const actionPlans = pgTable("action_plans", {
  id: serial("id").primaryKey(),
  goalId: serial("goal_id").notNull().references(() => goals.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  planData: jsonb("plan_data").notNull(), // AI-generated action plan
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertIncomeSchema = createInsertSchema(incomeItems).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export const insertExpenseSchema = createInsertSchema(expenseItems).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export const insertGoalSchema = createInsertSchema(goals).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
  status: true,
}).extend({
  targetAmount: z.string().nullable().optional(),
  targetDate: z.coerce.date().nullable().optional(),
});

export const insertActionPlanSchema = createInsertSchema(actionPlans).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertIncome = z.infer<typeof insertIncomeSchema>;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type InsertGoal = z.infer<typeof insertGoalSchema>;
export type InsertActionPlan = z.infer<typeof insertActionPlanSchema>;
export type IncomeItem = typeof incomeItems.$inferSelect;
export type ExpenseItem = typeof expenseItems.$inferSelect;
export type Goal = typeof goals.$inferSelect;
export type ActionPlan = typeof actionPlans.$inferSelect;
