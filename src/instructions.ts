export const SERVER_INSTRUCTIONS = `This server provides access to a Firefly III personal finance manager instance. It supports managing accounts, transactions, categories, tags, and financial insights.

## Key Concepts
- **Accounts** have types: asset (checking, savings), expense (merchants/payees), revenue (income sources), liabilities (loans, debt).
- **Transactions** have types: withdrawal (expense from asset account), deposit (income to asset account), transfer (between asset accounts).
- All dates use YYYY-MM-DD format (ISO 8601).
- Amounts are strings to avoid floating-point precision issues.
- Pagination defaults to 50 items per page. Check the "has_more" field to know if more pages exist.

## Workflows
- **Check spending**: Use get-summary for a high-level overview, then insight-expense-category for category breakdown, then list-transactions with date filters for details.
- **Find transactions**: Use search-transactions for keyword/field search, or list-transactions-by-account/category/tag for filtered browsing.
- **Categorize spending**: Use list-categories to see existing categories, store-category to create new ones, then update-transaction to assign categories.
- **Create transactions**: For withdrawals, provide source_id or source_name (your asset account) and destination_name (the merchant). For deposits, provide source_name (income source) and destination_id or destination_name (your asset account). For transfers, provide both source and destination as asset accounts.

## Tool Relationships
- list-accounts → use account IDs with list-transactions-by-account or as source_id/destination_id in store-transaction.
- list-categories → use category IDs with list-transactions-by-category or insight-expense-category/insight-income-category.
- list-tags → use tag names or IDs with list-transactions-by-tag.
`;
