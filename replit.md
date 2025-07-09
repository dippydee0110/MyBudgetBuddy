# MyBudgetBuddy

## Overview
Personal finance application with AI-powered budgeting insights and expense optimization recommendations. Users can track income/expenses, set financial goals, and receive AI-generated action plans.

## Recent Changes
- **2025-01-09**: Switched AI provider from Claude to ChatGPT/OpenAI
- **2025-01-09**: Fixed goal creation validation error with null/empty string handling
- **2025-01-09**: Added detailed error logging for goal validation debugging

## Current Issues
- Goal creation still failing with validation errors despite fixes
- Need OpenAI API key to activate AI features
- Schema validation for decimal fields (targetAmount) may be causing issues

## Project Architecture
- Frontend: React with TypeScript, shadcn/ui components
- Backend: Express.js with PostgreSQL via Drizzle ORM
- Authentication: Replit Auth with session management
- AI Integration: OpenAI GPT-4o for financial insights
- Database: PostgreSQL with proper relationships

## Key Features
1. Income/Expense tracking
2. Financial goal setting
3. AI-powered budget predictions
4. Expense reduction recommendations
5. Debt paydown strategies
6. Goal-based action planning

## User Preferences
- Non-technical user requiring simple explanations
- Prefers working solutions over explanations
- Wants comprehensive financial planning features