// Handles SQLite's JSON-as-string storage for array fields like tags and responsibilities
export function parseJsonArray(value: string | string[] | null | undefined): string[] {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== 'string') return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Strips passwordHash and parses JSON tags before sending user data to the client
export function sanitizeUser<T extends { passwordHash?: string; tags?: any }>(
  user: T | null | undefined
): (Omit<T, 'passwordHash'> & { tags: string[] }) | null {
  if (!user) return null;
  const { passwordHash: _hash, ...rest } = user;
  return {
    ...rest,
    tags: parseJsonArray(user.tags),
  };
}
