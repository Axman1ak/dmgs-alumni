import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { DirectoryClient } from "@/components/directory/DirectoryClient";
import { createClient } from "@/lib/supabase/server";
import type { Person } from "@/lib/options";

export const dynamic = "force-dynamic";

/**
 * Directory. Reads the `directory_people` view, which hides each person's
 * email unless they chose to share it. Filtering happens in the browser:
 * a few hundred rows is small enough to search instantly.
 */
export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: { class?: string; person?: string; q?: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // The API returns at most 1,000 rows per request, so load the register in
  // pages. Ordering by id as a tie-breaker keeps the pages stable.
  const COLS =
    "id, profile_id, full_name, first_name, last_name, maiden_name, former_name, class_year, country, state, industry, job_title, employer, interests, connect_pref, linkedin_url, social_url, photo_url, email, email_shared";
  async function loadPeople() {
    const all: Person[] = [];
    const PAGE = 1000;
    for (let from = 0; from < 20000; from += PAGE) {
      const { data } = await supabase
        .from("directory_people")
        .select(COLS)
        .order("last_name", { ascending: true, nullsFirst: false })
        .order("id", { ascending: true })
        .range(from, from + PAGE - 1);
      all.push(...((data ?? []) as Person[]));
      if (!data || data.length < PAGE) break;
    }
    return all;
  }

  const [people, { data: me }] = await Promise.all([
    loadPeople(),
    supabase.from("profiles").select("class_year").eq("id", user.id).single(),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="m-app">
        <DirectoryClient
          people={people}
          me={user.id}
          myClass={me?.class_year ?? null}
          initialClass={searchParams.class ?? ""}
          initialPerson={searchParams.person ?? null}
          initialQuery={searchParams.q ?? ""}
        />
      </main>
      <SiteFooter />
    </>
  );
}
