import { fetchActiveSections } from "@/lib/supabase"
import { GameContent } from "@/components/portfolio-home"

export const revalidate = 60

export default async function Home() {
  const initialSections = await fetchActiveSections()
  return <GameContent initialSections={initialSections} />
}