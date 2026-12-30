import type { z } from 'zod';

/** Pesan kesalahan pertama dari skema; `fields` membatasi ke isian yang sedang tampil di layar. */
export function formIssue(schema: z.ZodType, data: unknown, fields?: string[]): string | null {
  const result = schema.safeParse(data);
  if (result.success) return null;
  const issue = fields
    ? result.error.issues.find((item) => fields.includes(String(item.path[0])))
    : result.error.issues[0];
  return issue?.message ?? null;
}
