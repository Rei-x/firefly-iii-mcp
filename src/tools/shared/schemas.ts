import { z } from "zod";

export const accountTypeFilter = z
  .enum([
    "all",
    "asset",
    "cash",
    "expense",
    "revenue",
    "special",
    "hidden",
    "liability",
    "liabilities",
    "Default account",
    "Cash account",
    "Asset account",
    "Expense account",
    "Revenue account",
    "Initial balance account",
    "Beneficiary account",
    "Import account",
    "Reconciliation account",
    "Loan",
    "Debt",
    "Mortgage",
  ])
  .optional()
  .describe("Account type filter");

export const transactionTypeFilter = z
  .enum([
    "all",
    "withdrawal",
    "withdrawals",
    "expense",
    "deposit",
    "deposits",
    "income",
    "transfer",
    "transfers",
    "opening_balance",
    "reconciliation",
    "special",
    "specials",
    "default",
  ])
  .optional()
  .describe("Transaction type filter");

export const transactionTypeProperty = z
  .enum([
    "withdrawal",
    "deposit",
    "transfer",
    "reconciliation",
    "opening balance",
  ])
  .describe("Type of transaction");
