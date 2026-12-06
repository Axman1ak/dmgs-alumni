import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Put a newly approved member in the directory, using the details they gave
 * at sign-up. If `linkId` names an unclaimed register listing, that listing is
 * linked to them instead of creating a second one. Only unclaimed listings can
 * be linked (the .is() guard), so nobody can take over another member's.
 */
export async function addToDirectory(supabase: SupabaseClient, memberId: string, linkId?: string | null) {
  const { data: existing } = await supabase
    .from("alumni")
    .select("id")
    .eq("profile_id", memberId)
    .maybeSingle();
  if (existing) return;

  const { data: p } = await supabase
    .from("profiles")
    .select("full_name, first_name, last_name, maiden_name, occupation, city, state, country, phone, bio, class_year")
    .eq("id", memberId)
    .single();
  if (!p) return;

  let linked = false;
  if (linkId && linkId !== "new") {
    const { data: updated } = await supabase
      .from("alumni")
      .update({
        profile_id: memberId,
        full_name: p.full_name,
        ...(p.first_name ? { first_name: p.first_name } : {}),
        ...(p.last_name ? { last_name: p.last_name } : {}),
        ...(p.maiden_name ? { maiden_name: p.maiden_name } : {}),
        ...(p.class_year ? { class_year: p.class_year } : {}),
        ...(p.occupation ? { occupation: p.occupation } : {}),
        ...(p.city ? { city: p.city } : {}),
        ...(p.state ? { state: p.state } : {}),
        ...(p.country ? { country: p.country } : {}),
        ...(p.phone ? { phone: p.phone } : {}),
        ...(p.bio ? { bio: p.bio } : {}),
        is_published: true,
      })
      .eq("id", linkId)
      .is("profile_id", null)
      .select("id");
    linked = (updated?.length ?? 0) > 0;
  }

  if (!linked) {
    await supabase.from("alumni").insert({
      profile_id: memberId,
      full_name: p.full_name,
      first_name: p.first_name,
      last_name: p.last_name,
      maiden_name: p.maiden_name,
      occupation: p.occupation,
      city: p.city,
      state: p.state,
      country: p.country,
      phone: p.phone,
      bio: p.bio,
      class_year: p.class_year,
      chapter: "Member",
      is_published: true,
    });
  }
}
