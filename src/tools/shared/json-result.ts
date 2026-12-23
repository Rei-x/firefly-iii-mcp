const MAX_RESPONSE_CHARS = 20_000;

export const jsonResult = (data: unknown) => {
  const text = JSON.stringify(data ?? null, null, 2);

  if (text.length > MAX_RESPONSE_CHARS) {
    const truncated = text.slice(0, MAX_RESPONSE_CHARS);
    return {
      content: [
        {
          text: `${truncated}\n\n[TRUNCATED — response exceeded ${MAX_RESPONSE_CHARS} chars. Use pagination or filters to narrow results.]`,
          type: "text" as const,
        },
      ],
    };
  }

  return {
    content: [
      {
        text,
        type: "text" as const,
      },
    ],
  };
};

const formatApiError = (result: {
  error?: unknown;
  response?: Response;
}): string => {
  if (result.error instanceof Error) {
    return `Firefly III API error: ${result.error.message}`;
  }
  if (result.response) {
    const body = JSON.stringify(result.error, null, 2);
    return body === "{}" || body === "null"
      ? `Firefly III API error: ${result.response.status} ${result.response.statusText}`
      : body;
  }
  return `Firefly III API error: ${String(result.error)}`;
};

export const apiErrorResult = (result: {
  error?: unknown;
  response?: Response;
}) => ({
  content: [{ text: formatApiError(result), type: "text" as const }],
  isError: true as const,
});

export const mappedApiResult = <T>(
  result: { data?: T; error?: unknown; response?: Response },
  mapper: (data: T) => unknown
) => {
  if (result.error !== undefined) {
    return apiErrorResult(result);
  }
  if (result.data === undefined) {
    return jsonResult(null);
  }
  return jsonResult(mapper(result.data));
};
