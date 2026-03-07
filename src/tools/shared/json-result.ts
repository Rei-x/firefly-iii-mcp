export const jsonResult = (data: unknown) => ({
  content: [{ text: JSON.stringify(data, null, 2), type: "text" as const }],
});
