-- Class set prefects (senior prefect boy and girl per class), supplied by the
-- association. Sign-up asks for the senior prefect in the applicant's final
-- year. When the answer matches this list for the applicant's class, the
-- member is approved automatically. Everyone else waits for an admin.
--
-- The list is the answer key, so nobody can read it through the API: RLS is
-- on with no policies and table grants are revoked. Only the server (service
-- role) reads it, and super admins can edit it in the Supabase dashboard.

create table if not exists public.class_prefects (
  id          uuid primary key default gen_random_uuid(),
  class_year  integer not null,
  role        text not null check (role in ('SPB', 'SPG')),
  full_name   text not null,
  created_at  timestamptz not null default now()
);
create index if not exists class_prefects_year_idx on public.class_prefects (class_year);

alter table public.class_prefects enable row level security;
revoke all on public.class_prefects from anon, authenticated;

-- How a member was approved: null (by an admin) or 'prefect' (automatic).
alter table public.profiles add column if not exists approved_via text;

-- Members can't set it on themselves (same rule as status and approved_at).
create or replace function public.guard_profile_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_super_admin() then
    new.role          := old.role;
    new.status        := old.status;
    new.admin_of_year := old.admin_of_year;
    new.approved_at   := old.approved_at;
    new.approved_by   := old.approved_by;
    new.approved_via  := old.approved_via;
  end if;
  return new;
end;
$$;

insert into public.class_prefects (class_year, role, full_name) values
  (1960, 'SPB', 'John Omowaye Ibigbami'),
  (1970, 'SPB', 'Olu Falayi'),
  (1970, 'SPG', 'Tomilola Omotade'),
  (1973, 'SPB', 'Patrick Adedayo Ajayi'),
  (1973, 'SPG', 'Tola Shadare'),
  (1974, 'SPB', 'Charles Gbenga Olofin'),
  (1974, 'SPG', 'Elizabeth Ajayi'),
  (1975, 'SPB', 'David Adekunle'),
  (1975, 'SPG', 'Olufunke Ojooba-Adams'),
  (1976, 'SPB', 'Gabriel Jejeniwa'),
  (1976, 'SPG', 'Remi Idowu-Adewinmisi'),
  (1977, 'SPB', 'Felix Aluko'),
  (1977, 'SPG', 'Adesola Osasona-Olajide'),
  (1978, 'SPB', 'Samuel Monday Okpegboro'),
  (1978, 'SPG', 'Folasade Omotade'),
  (1979, 'SPB', 'Olawole Olayinka'),
  (1979, 'SPG', 'Bolanle Dada-Arokodare'),
  (1980, 'SPB', 'Julius Ajidahun'),
  (1980, 'SPG', 'Foluso Omotade-Olufadeji'),
  (1981, 'SPB', 'Femi Arowomole'),
  (1981, 'SPG', 'Bolanle Apanisile'),
  (1983, 'SPB', 'Yemi Adeyinfa'),
  (1983, 'SPG', 'Comfort Famuyide-Adepoju'),
  (1985, 'SPB', 'Oluyemi Ogidi'),
  (1985, 'SPG', 'Foluke Folowosele'),
  (1986, 'SPB', 'Tope Falope'),
  (1986, 'SPG', 'Funke Oladipo'),
  (1988, 'SPB', 'Samuel Bodunde'),
  (1988, 'SPG', 'Oladunni Abe'),
  (1990, 'SPB', 'Oladele Thompson Jeje'),
  (1990, 'SPG', 'Adenike Ishola'),
  (1993, 'SPB', 'Oyedeji Ojo'),
  (1993, 'SPG', 'Afusat Jimoh'),
  (1994, 'SPB', 'Jide Fayomi'),
  (1994, 'SPG', 'Olapeju Alege-Olowo'),
  (1995, 'SPB', 'Agboola Omotuyi'),
  (1996, 'SPB', 'Bright Omotayo Esan'),
  (1996, 'SPG', 'Margret Olaoluwa Obadare'),
  (1997, 'SPB', 'Babatola Ayiti'),
  (1997, 'SPG', 'Bunmi Ogunjesa'),
  (2002, 'SPB', 'Oladele Ojo'),
  (2002, 'SPG', 'Rita Adeola Adetipe'),
  (2003, 'SPB', 'Oluwafemi Osayomi'),
  (2003, 'SPG', 'Yetunde Adagbada'),
  (2004, 'SPB', 'Gbenga Olarewaju'),
  (2004, 'SPG', 'Olawumi Talabi'),
  (2006, 'SPB', 'Kolawole Peter Ogundana'),
  (2006, 'SPG', 'Ifeoluwa Rachael Ojo'),
  (2007, 'SPB', 'Francis Adaramola Taiwo'),
  (2007, 'SPG', 'Omowumi Ariyo'),
  (2008, 'SPB', 'Amos Ijoko'),
  (2008, 'SPG', 'Oluwakemi Adeeko'),
  (2009, 'SPB', 'Abayomi Dada'),
  (2009, 'SPG', 'Oluwagbemi Oloba'),
  (2011, 'SPB', 'Babatunde Olakiitan'),
  (2011, 'SPG', 'Ilemobade Adeniyi-Abe'),
  (2012, 'SPB', 'Sunday Ijoko'),
  (2012, 'SPG', 'Damilola Ajisafe'),
  (2017, 'SPB', 'Olajide Adebayo'),
  (2017, 'SPG', 'Florence Omoboriowo'),
  (2018, 'SPB', 'Omolewa Success Oluwapelumi'),
  (2018, 'SPG', 'Iseoluwa Aniyikaye Blessing'),
  (2019, 'SPB', 'Olakunle Stephen Oluwanifemi'),
  (2019, 'SPG', 'Bisola Adetimiro'),
  (2020, 'SPB', 'Emmanuel Arabi'),
  (2020, 'SPG', 'Adijat Adewumi'),
  (2021, 'SPB', 'Ademidun Ibiyemi'),
  (2021, 'SPG', 'Damilola Oni'),
  (2022, 'SPB', 'Samuel Afolayan'),
  (2022, 'SPG', 'Flourish Atolagbe'),
  (2024, 'SPB', 'Goodluck Oladeji'),
  (2024, 'SPG', 'Testimony Onifade'),
  (2025, 'SPB', 'Odunayo Ogundunmade');
