# Project: Personal Expense Tracker — Frontend Development

Act as a senior frontend developer. Build a complete, responsive Personal Expense Tracker application using **React, TypeScript and Vite**.

The application will eventually connect to a backend built with NestJS, Knex.js and PostgreSQL. For now, focus only on frontend development. Do not create or modify backend code.

## 1. Project setup


Technology requirements:
- React
- TypeScript
- Vite
- React Router for navigation
- Axios for future API integration
- A suitable icon library such as Lucide React
- Reusable components
- Responsive CSS

Use a clean and maintainable project structure. Avoid putting the entire application in one component.

## 2. Application modules

The application should have the following pages:

1. Dashboard
2. Transaction History
3. Future Plans
4. Expenses
5. Savings
6. PF
7. ESI
8. Settings
9. Login
10. Registration

Create a consistent sidebar navigation for the main application pages.

The sidebar should be responsive and support mobile navigation.

## 3. Dashboard

The dashboard is the main overview of the user's finances.

Display:

- Total account balance
- Available Salary Account balance
- Total monthly income
- Total monthly expenses
- Monthly budget
- Budget remaining
- Total savings
- Future Plan reserved amount
- Recent transactions
- Account-wise balances

Include a month selector so the user can view financial information for a selected month.

Important:
- The monthly budget is common, not category-wise.
- The budget resets every month.
- Unused budget does not carry forward.
- Account balances already include reserved money. Do not add reserved money again to total account balance.
- Available Salary Account balance = actual Salary Account balance - total reserved amount.

Use meaningful charts only where they help users understand their financial information.

## 4. Accounts

The application has exactly three account types:

1. Salary Account
2. Savings Account
3. Cash Wallet

Display account balances clearly.

Account rules:
- Salary is credited to Salary Account.
- Expenses can be paid only from Savings Account or Cash Wallet.
- Salary Account to Savings Account transfer is supported.
- Savings Account to Cash Wallet transfer is supported.
- Other Income can be deposited into any account.

Do not allow users to create arbitrary account types.

## 5. Transaction History

Create a transaction history page with:

- Transaction list
- Search
- Filters
- Date range selection
- Transaction type filter
- Account filter
- Edit and delete actions
- Pagination or suitable list loading

Provide a common **Add Transaction** button on this page.

The six transaction types are:

1. Salary
2. Other Income
3. Expense
4. Account Transfer
5. Future Plan Reserve
6. Future Plan Release

Display appropriate form fields based on the selected transaction type.

Examples:

Salary:
- Name
- Amount
- Transaction date
- Description

Other Income:
- Name
- Amount
- Deposit account
- Transaction date
- Description

Expense:
- Name
- Amount
- Payment account (Savings Account or Cash Wallet)
- Transaction date
- Description

Account Transfer:
- From account
- To account
- Amount
- Transaction date
- Description

Future Plan Reserve:
- Select future plan
- Amount
- Transaction date

Future Plan Release:
- Select future plan
- Amount
- Transaction date

Do not show irrelevant fields for a selected transaction type.

## 6. Future Plans

Create a page to manage financial goals.

Display:
- Plan name
- Target amount
- Saved amount
- Remaining amount
- Progress percentage
- Progress bar

Allow users to:
- Create a future plan
- Edit a future plan
- Reserve money for a plan
- Release reserved money
- Delete a plan

The account used for reserving money should be displayed.

Deleting a plan must have a confirmation dialog explaining that its reserved amount will be released.

Do not implement financial calculations independently in multiple components. Keep calculations reusable.

## 7. Expenses

Create an expense overview page.

Display:
- Total expenses for the selected month
- Expense transactions
- Monthly expense trend
- Account used for each expense

Expenses are paid only from Savings Account or Cash Wallet.

Do not introduce category-wise budgets.

Users can enter any expense name they want.

## 8. Savings

Create a savings overview page.

Display:
- Savings Account balance
- Cash Wallet balance
- Total savings overview
- Account transfers
- Relevant savings-related transactions

Do not count account transfers as income or expenses.

## 9. PF and ESI

Create separate PF and ESI pages.

Both pages should support manual monthly record entry.

Display:
- Month
- Amount
- Accumulated total
- Monthly history

Rules:
- One PF record per month.
- One ESI record per month.
- No automatic PF or ESI calculations.

## 10. Settings

Create a settings page with sections for:

- User profile
- Personal information
- Account overview
- Monthly budget configuration
- Backup and restore (UI only for now)

## 11. Authentication UI

Create:
- Login page
- Registration page

Registration fields:
- Name
- Email
- Password
- Confirm password

Login fields:
- Email
- Password

Prepare the frontend for future JWT-based authentication, but do not implement a fake authentication backend.

## 12. UI/UX requirements

Design a modern, clean and professional personal finance dashboard.

Requirements:
- Consistent color palette
- Clear typography
- Good spacing and alignment
- Professional cards
- Readable tables
- Responsive layouts
- Appropriate empty states
- Loading states
- Error states
- Confirmation dialogs
- Form validation
- Toast notifications

Avoid:
- Overcrowded dashboards
- Excessive animations
- Unnecessary gradients
- Too many colors
- Inconsistent styling
- Repeated code
- Unnecessary components

Make the application look like a polished real-world finance management product.

## 13. Frontend architecture

Use a feature-based folder structure.

Keep separate folders for:
- Components
- Pages
- Layouts
- Routes
- Hooks
- Types
- Utilities
- Services
- Context or state management

Keep API calls inside service files, not directly inside page components.

Create a centralized Axios instance with a configurable API base URL.

For now, use mock data and local frontend state where necessary.

Keep the mock data separate from UI components so that it can later be replaced with real backend API responses.

Do not store important financial information permanently in localStorage as a substitute for the future database.

## 14. Important development instructions

1. First inspect the existing workspace before creating files.
2. Do not modify any existing backend project.
3. Build the frontend in `Expense-Tracker-Frontend`.
4. Use TypeScript properly. Avoid unnecessary `any`.
5. Create reusable components and maintain a clear folder structure.
6. Implement actual navigation and working forms, not just static screenshots.
7. Ensure the application runs without TypeScript errors.
8. Test the responsive layout.
9. Do not invent additional financial features that are not listed here.
10. Keep the code understandable because I will study and maintain it myself.

## 15. Expected result

Build the complete frontend with all listed pages, navigation, forms, mock data, responsive layouts and reusable components.

Before implementation, inspect the workspace and propose the folder structure. Then implement the application in manageable stages.

After implementation, provide:
- Final folder structure
- Packages installed
- How to run the application
- Features implemented
- Any remaining incomplete functionality

Remember: This is the frontend of a real full-stack project. Keep the architecture ready for integration with the future NestJS backend.