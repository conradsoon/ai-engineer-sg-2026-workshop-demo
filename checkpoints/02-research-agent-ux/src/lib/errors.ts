export function safeErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : "Unknown error";
  return message.replace(/sk-[A-Za-z0-9*_-]+/g, "sk-[redacted]");
}
