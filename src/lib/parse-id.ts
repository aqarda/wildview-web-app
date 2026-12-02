/**
 * File:        src/lib/parse-id.ts
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This file has one helper that turns the id from a page address, such as the 12 in
 * /animals/12, into a number. Inputs: the id as text, taken from the URL. Processing: it checks
 * that the text is a whole number above zero. Outputs: the id as a number, or null when the text
 * is not a valid id, so pages and API routes can answer "not found" without asking the database.
 */

export function parseId(value: string): number | null {
  if (!/^\d+$/.test(value)) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
