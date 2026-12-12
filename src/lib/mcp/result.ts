export const failed = (text: string) => ({ content: [{ type: "text" as const, text }], isError: true });
export const READ_ONLY = { readOnlyHint: true, idempotentHint: true, openWorldHint: false } as const;
export const LOAD_FAILED = "DigiFlex-AI could not load this right now. Please try again.";
