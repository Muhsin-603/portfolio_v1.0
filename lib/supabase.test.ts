import { test, describe } from "node:test"
import assert from "node:assert"
import { getSupabaseClient, isValidSectionRow } from "./supabase"

describe("Supabase client & section row validation", () => {
  test("getSupabaseClient returns null when env vars are missing or empty", () => {
    assert.strictEqual(getSupabaseClient(), null)
  })

  test("isValidSectionRow validates portfolio_sections shape", () => {
    assert.strictEqual(
      isValidSectionRow({
        id: "inventory",
        label: "Inventory",
        content: { projects: [] },
        sort_order: 2,
        is_active: true,
      }),
      true,
    )

    assert.strictEqual(isValidSectionRow(null), false)
    assert.strictEqual(isValidSectionRow({ id: "", label: "X", content: {}, sort_order: 0, is_active: true }), false)
    assert.strictEqual(isValidSectionRow({ id: "x", label: "X", content: [], sort_order: 0, is_active: true }), false)
    assert.strictEqual(
      isValidSectionRow({ id: "x", label: "X", content: {}, sort_order: Number.NaN, is_active: true }),
      false,
    )
  })
})
