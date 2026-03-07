// Pick-based mappers for each Firefly III resource type.
// Design: pick (don't omit) so new upstream fields are excluded by default.

/* ---------- helpers ---------- */

const pick = <T extends Record<string, unknown>>(
  obj: T,
  keys: string[]
): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null) {
      out[k] = obj[k];
    }
  }
  return out;
};

const flattenRead = (
  item: { id?: string; attributes?: Record<string, unknown> },
  mapper: (attrs: Record<string, unknown>) => Record<string, unknown>
) => ({ id: item.id, ...mapper(item.attributes ?? {}) });

interface RawPagination {
  total?: number;
  current_page?: number;
  per_page?: number;
  total_pages?: number;
  [key: string]: unknown;
}

export const mapPagination = (meta?: { pagination?: RawPagination }) => {
  const p = meta?.pagination;
  if (!p) {
    return;
  }
  return {
    current_page: p.current_page,
    has_more:
      p.current_page !== undefined && p.total_pages !== undefined
        ? p.current_page < p.total_pages
        : undefined,
    total: p.total,
    total_pages: p.total_pages,
  };
};

/* ---------- transactions ---------- */

const SPLIT_KEYS = [
  "transaction_journal_id",
  "type",
  "date",
  "amount",
  "description",
  "source_id",
  "source_name",
  "destination_id",
  "destination_name",
  "currency_code",
  "currency_symbol",
  "foreign_amount",
  "foreign_currency_code",
  "category_id",
  "category_name",
  "budget_id",
  "budget_name",
  "bill_id",
  "bill_name",
  "tags",
  "notes",
  "reconciled",
  "external_url",
];

export const mapTransactionSplit = (split: Record<string, unknown>) =>
  pick(split, SPLIT_KEYS);

export const mapTransaction = (attrs: Record<string, unknown>) => ({
  ...pick(attrs, ["created_at", "group_title"]),
  transactions: Array.isArray(attrs.transactions)
    ? attrs.transactions
        .filter(
          (t): t is Record<string, unknown> =>
            typeof t === "object" && t !== null
        )
        .map(mapTransactionSplit)
    : [],
});

export const mapTransactionRead = (item: {
  id?: string;
  attributes?: Record<string, unknown>;
}) => flattenRead(item, mapTransaction);

export const mapTransactionArray = (data: {
  data?: { id?: string; attributes?: Record<string, unknown> }[];
  meta?: { pagination?: RawPagination };
}) => ({
  data: (data.data ?? []).map(mapTransactionRead),
  pagination: mapPagination(data.meta),
});

export const mapTransactionSingle = (data: {
  data?: { id?: string; attributes?: Record<string, unknown> };
}) => mapTransactionRead(data.data ?? {});

/* ---------- accounts ---------- */

const ACCOUNT_KEYS = [
  "name",
  "type",
  "active",
  "account_role",
  "currency_code",
  "currency_symbol",
  "current_balance",
  "notes",
  "iban",
  "account_number",
  "liability_type",
  "liability_direction",
  "include_net_worth",
  "last_activity",
];

export const mapAccountRead = (item: {
  id?: string;
  attributes?: Record<string, unknown>;
}) => flattenRead(item, (attrs) => pick(attrs, ACCOUNT_KEYS));

export const mapAccountArray = (data: {
  data?: { id?: string; attributes?: Record<string, unknown> }[];
  meta?: { pagination?: RawPagination };
}) => ({
  data: (data.data ?? []).map(mapAccountRead),
  pagination: mapPagination(data.meta),
});

export const mapAccountSingle = (data: {
  data?: { id?: string; attributes?: Record<string, unknown> };
}) => mapAccountRead(data.data ?? {});

/* ---------- categories ---------- */

const mapCurrencySum = (items: unknown) => {
  if (!Array.isArray(items)) {
    return;
  }
  return items.map((e: Record<string, unknown>) =>
    pick(e, ["currency_code", "sum"])
  );
};

export const mapCategoryRead = (item: {
  id?: string;
  attributes?: Record<string, unknown>;
}) =>
  flattenRead(item, (attrs) => {
    const base = pick(attrs, ["name", "notes"]);
    const spent = mapCurrencySum(attrs.spent);
    const earned = mapCurrencySum(attrs.earned);
    if (spent) {
      base.spent = spent;
    }
    if (earned) {
      base.earned = earned;
    }
    return base;
  });

export const mapCategoryArray = (data: {
  data?: { id?: string; attributes?: Record<string, unknown> }[];
  meta?: { pagination?: RawPagination };
}) => ({
  data: (data.data ?? []).map(mapCategoryRead),
  pagination: mapPagination(data.meta),
});

export const mapCategorySingle = (data: {
  data?: { id?: string; attributes?: Record<string, unknown> };
}) => mapCategoryRead(data.data ?? {});

/* ---------- tags ---------- */

const TAG_KEYS = ["tag", "description", "date"];

export const mapTagRead = (item: {
  id?: string;
  attributes?: Record<string, unknown>;
}) => flattenRead(item, (attrs) => pick(attrs, TAG_KEYS));

export const mapTagArray = (data: {
  data?: { id?: string; attributes?: Record<string, unknown> }[];
  meta?: { pagination?: RawPagination };
}) => ({
  data: (data.data ?? []).map(mapTagRead),
  pagination: mapPagination(data.meta),
});

export const mapTagSingle = (data: {
  data?: { id?: string; attributes?: Record<string, unknown> };
}) => mapTagRead(data.data ?? {});

/* ---------- insights / summary ---------- */

const SUMMARY_KEYS = [
  "key",
  "title",
  "monetary_value",
  "currency_code",
  "value_parsed",
];

export const mapBasicSummary = (data: Record<string, unknown>) => {
  const entries = Object.values(data).filter(
    (e): e is Record<string, unknown> => typeof e === "object" && e !== null
  );
  return entries.map((e) => pick(e, SUMMARY_KEYS));
};

const INSIGHT_KEYS = [
  "id",
  "name",
  "difference",
  "difference_float",
  "currency_code",
];

export const mapInsightGroup = (data: unknown) => {
  if (!Array.isArray(data)) {
    return [];
  }
  return data.map((e: Record<string, unknown>) => pick(e, INSIGHT_KEYS));
};
