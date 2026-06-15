'use server'

import { getSession } from '@/lib/auth'
import { suggestCategoryIcon } from '@/lib/openai'

/** Admin-only: AI-pick a Lucide icon NAME for a category name (for the form's
 *  "AI tanla" button). Returns null if unauthenticated or name is empty. */
export async function suggestIconAction(name: string): Promise<string | null> {
  if (!(await getSession())) return null
  if (!name || !name.trim()) return null
  return suggestCategoryIcon(name)
}
