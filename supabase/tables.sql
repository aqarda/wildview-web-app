-- Fernando Lopez (Member 1) - Group 8
-- Dec 2, 2026
--
-- This script makes the zones and animals tables and fills them with sample data, and it is the first file to run on a new Supabase project.
-- It has no inputs, it only needs an empty Supabase project or one where this file was already run.
-- It makes both tables, links each animal to a zone, adds indexes for the zone and category filters and a trigger that updates updated_at on every edit.
-- It turns on Row Level Security with read-only rules for everyone, and security-rules.sql later swaps these for the full rules that let admins make changes.
-- It adds 4 zones and 11 sample animals, and running it again skips anything that already exists instead of making copies.


-- zones table
create table if not exists public.zones (
  id bigint generated always as identity primary key,
  name text not null unique,
  description text,
  created_at timestamptz not null default now()
);


-- animals table
create table if not exists public.animals (
  id bigint generated always as identity primary key,
  name text not null unique,
  species text not null,
  category text not null check (category in ('Mammal', 'Bird', 'Reptile', 'Amphibian', 'Fish', 'Invertebrate')),
  description text,
  diet text,
  habitat text,
  conservation_status text,
  fun_fact text,
  image_url text,
  on_view_today boolean not null default true,
  zone_id bigint references public.zones (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- indexes for the zone and category filters
create index if not exists animals_zone_id_idx on public.animals (zone_id);
create index if not exists animals_category_idx on public.animals (category);


-- keeps updated_at current every time an animal is edited
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists animals_set_updated_at on public.animals;
create trigger animals_set_updated_at
before update on public.animals
for each row execute function public.set_updated_at();


-- security rules, read only until security-rules.sql adds the admin rules
alter table public.zones enable row level security;
alter table public.animals enable row level security;

drop policy if exists "Anyone can read zones" on public.zones;
create policy "Anyone can read zones"
on public.zones for select
to anon, authenticated
using (true);

drop policy if exists "Anyone can read animals" on public.animals;
create policy "Anyone can read animals"
on public.animals for select
to anon, authenticated
using (true);

grant select on public.zones, public.animals to anon, authenticated;
grant insert, update, delete on public.zones, public.animals to authenticated;


-- sample zones
insert into public.zones (name, description) values
  ('Destination Africa', 'Savanna and rainforest habitats with gorillas, giraffes, hippos and lions.'),
  ('Canadian Wilds', 'Forest and mountain habitats for animals native to Canada.'),
  ('Penguin Plunge', 'Indoor and outdoor pools for several penguin species.'),
  ('Eurasia', 'Mountain and forest habitats for animals from Europe and Asia.')
on conflict (name) do nothing;


-- sample animals, each one is matched to its zone by the zone name
insert into public.animals (name, species, category, diet, habitat, conservation_status, description, fun_fact, zone_id)
select v.name, v.species, v.category, v.diet, v.habitat, v.status, v.description, v.fun_fact, z.id
from (values
  ('Western Lowland Gorilla', 'Gorilla gorilla gorilla', 'Mammal', 'Leaves, stems and fruit', 'Tropical rainforest', 'Critically Endangered', 'The largest living primate, living in family groups led by a silverback.', 'Gorillas build a fresh sleeping nest out of leaves every night.', 'Destination Africa'),
  ('Masai Giraffe', 'Giraffa tippelskirchi', 'Mammal', 'Acacia leaves', 'Savanna', 'Endangered', 'The tallest land animal, with jagged leaf-shaped spots.', 'A giraffe tongue can be close to half a metre long.', 'Destination Africa'),
  ('Common Hippopotamus', 'Hippopotamus amphibius', 'Mammal', 'Grasses', 'Rivers and lakes', 'Vulnerable', 'Spends most of the day in water and grazes on land at night.', 'Hippos cannot really swim. They walk or push off along the bottom.', 'Destination Africa'),
  ('African Lion', 'Panthera leo', 'Mammal', 'Large hoofed animals', 'Savanna and grassland', 'Vulnerable', 'The only cat that lives in social groups called prides.', 'A lion roar can be heard up to 8 km away.', 'Destination Africa'),
  ('Grizzly Bear', 'Ursus arctos horribilis', 'Mammal', 'Roots, berries, fish and small mammals', 'Mountains and forests', 'Least Concern', 'A large brown bear found across western Canada.', 'Grizzlies can smell food from several kilometres away.', 'Canadian Wilds'),
  ('Moose', 'Alces alces', 'Mammal', 'Twigs, leaves and water plants', 'Boreal forest and wetlands', 'Least Concern', 'The largest member of the deer family.', 'Moose are strong swimmers and can dive to eat underwater plants.', 'Canadian Wilds'),
  ('King Penguin', 'Aptenodytes patagonicus', 'Bird', 'Fish and squid', 'Sub-Antarctic islands', 'Least Concern', 'The second-largest penguin, with bright orange patches on its neck.', 'King penguins do not build nests. They balance the egg on their feet.', 'Penguin Plunge'),
  ('Gentoo Penguin', 'Pygoscelis papua', 'Bird', 'Krill and small fish', 'Antarctic coasts', 'Least Concern', 'Recognised by the white stripe across the top of its head.', 'Gentoos are the fastest swimming penguins, reaching about 36 km/h.', 'Penguin Plunge'),
  ('Humboldt Penguin', 'Spheniscus humboldti', 'Bird', 'Small schooling fish', 'Rocky coasts of Peru and Chile', 'Vulnerable', 'A warm-climate penguin with a black band across its chest.', 'Pink patches of bare skin on their faces help them stay cool.', 'Penguin Plunge'),
  ('Red Panda', 'Ailurus fulgens', 'Mammal', 'Mostly bamboo', 'Mountain forests', 'Endangered', 'A tree-dwelling mammal that spends most of its time eating bamboo.', 'Red pandas wrap their bushy tail around themselves like a blanket.', 'Eurasia'),
  ('Snow Leopard', 'Panthera uncia', 'Mammal', 'Wild sheep and goats', 'High mountains', 'Vulnerable', 'A big cat built for cold, rocky mountain slopes.', 'Snow leopards cannot roar.', 'Eurasia')
) as v(name, species, category, diet, habitat, status, description, fun_fact, zone_name)
join public.zones z on z.name = v.zone_name
on conflict (name) do nothing;