# MyBudgetBuddy

> AI-Powered Personal Finance — track your money, plan your goals, and get smart insights to take control of your financial future.

---

## Screenshot

![MyBudgetBuddy Landing Page](attached_assets/screenshots/dashboard.jpg)

---

## What It Does

MyBudgetBuddy is a personal finance web app that combines simple income/expense tracking with the power of AI to help you make smarter money decisions. Sign in, enter your numbers, set a goal, and let the AI build you a personalised plan.

---

## Features

### Budget & Expenses
- Add and manage all your **monthly income sources** (salary, freelance, side income, etc.)
- Track every **expense category** (rent, groceries, subscriptions, etc.)
- See a live **financial summary** — total income, total expenses, and your monthly surplus or deficit at a glance

### Goal Planner
- Create financial goals in plain English — e.g. "Save for a house deposit by 2026" or "Pay off my car loan"
- Set an optional **target amount** and **target date**
- Click **Generate Action Plan** and the AI produces a step-by-step personalised plan including:
  - Summary strategy
  - Numbered action steps with timeframes
  - Recommended budget adjustments per category
  - Product/tool suggestions that can help you get there faster
  - Timeline estimate and success metrics to track progress

### AI Insights (powered by GPT-4o)
- **Budget Prediction** — forecasts next month's income and expenses based on your history, with written analysis and specific recommendations
- **Expense Reduction Tips** — scans your spending and surfaces the biggest opportunities to cut costs with estimated monthly savings
- **Debt Paydown Strategy** — uses your monthly surplus to build a prioritised debt elimination plan with interest savings estimates

### Security
- Authentication via **Replit Auth** — no passwords to manage
- All data is stored in a private **PostgreSQL database** tied to your account
- Nobody else can see your financial information

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript, shadcn/ui, Tailwind CSS |
| Backend | Express.js (Node.js) |
| Database | PostgreSQL via Drizzle ORM |
| Auth | Replit Auth (session-based) |
| AI | OpenAI GPT-4o |
| Routing | Wouter |
| Data Fetching | TanStack Query v5 |

---

## Getting Started

1. **Sign in** using the "Sign In" / "Get Started Free" button on the landing page
2. Go to the **Budget & Expenses** tab and add your income sources and monthly expenses
3. Switch to the **Goal Planner** tab, click **Add Goal**, describe your goal, and hit save
4. Click **Generate Action Plan** on any goal to get your personalised AI roadmap
5. Visit the **AI Insights** tab for budget predictions, expense tips, and debt strategies

---

## Environment Variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `OPENAI_API_KEY` | Required for all AI features (GPT-4o) |
| `SESSION_SECRET` | Secures user sessions |

---

## Project Structure

```
├── client/
│   └── src/
│       ├── components/          # Reusable UI components
│       │   ├── financial-summary.tsx
│       │   ├── income-manager.tsx
│       │   ├── expense-manager.tsx
│       │   ├── goal-planner.tsx
│       │   └── ai-insights.tsx
│       └── pages/
│           ├── landing.tsx      # Public landing page
│           └── dashboard.tsx    # Authenticated app
├── server/
│   ├── routes.ts                # All API endpoints + AI logic
│   ├── storage.ts               # Database access layer
│   └── replitAuth.ts            # Authentication setup
└── shared/
    └── schema.ts                # Database schema + Zod types
```

---

© 2025 MyBudgetBuddy. Your path to financial freedom starts here.
