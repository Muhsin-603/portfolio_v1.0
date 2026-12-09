import { createClient, type SupabaseClient } from "@supabase/supabase-js"

export interface PortfolioSection {
  id: string
  label: string
  content: Record<string, unknown>
  sort_order: number
  is_active: boolean
  updated_at?: string
}

export const KNOWN_SECTION_IDS = ["spawn", "stats", "inventory", "journey", "factions", "puzzle"] as const

const globalForSupabase = globalThis as unknown as {
   __supabaseClient?: SupabaseClient
   __supabaseCredentials: string 
  }

function isValidSupabaseUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === "https:" || parsed.protocol === "http:"
  } catch {
    return false
  }
}

export function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  if (!url || !anonKey) return null

  const credentialSignature = `${url}::${anonKey}`

  if (!globalForSupabase.__supabaseClient || globalForSupabase.__supabaseCredentials !== credentialSignature) {
    globalForSupabase.__supabaseClient = createClient(url, anonKey)
    globalForSupabase.__supabaseCredentials = credentialSignature
  }
  return globalForSupabase.__supabaseClient
}

export function isValidSectionRow(row: unknown): row is PortfolioSection {
  if (!row || typeof row !== "object") return false
  const record = row as Record<string, unknown>
  return (
    typeof record.id === "string" &&
    record.id.length > 0 &&
    typeof record.label === "string" &&
    typeof record.sort_order === "number" &&
    Number.isFinite(record.sort_order) &&
    typeof record.is_active === "boolean" &&
    Boolean(record.content) &&
    typeof record.content === "object" &&
    !Array.isArray(record.content)
  )
}

export async function fetchActiveSections(): Promise<PortfolioSection[]> {
  const client = getSupabaseClient()
  if (!client) return []

  const { data, error } = await client
    .from("portfolio_sections")
    .select("id, label, content, sort_order, is_active, updated_at")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })

  if (error || !Array.isArray(data)) {
    return []
  }

  return data.filter(isValidSectionRow)
}
