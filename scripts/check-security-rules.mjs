/**
 * File:        scripts/check-security-rules.mjs
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This script checks that our Supabase security rules (RLS) work on the real database by acting
 * as a guest, a regular user and an admin. Inputs: the Supabase URL and public key, plus the demo
 * account emails and passwords, all read from .env.local. Processing: it talks to Supabase
 * directly, the same way someone could if they skipped our website, and tries things each access
 * level should and should not be allowed to do; nothing it changes is left behind, and checks for
 * tables that do not exist yet are skipped. Outputs: a PASS
 * or FAIL line for each check and a total, and it exits with code 1 if anything failed.
 *
 * Run it with:  node --env-file=.env.local scripts/check-security-rules.mjs
 */
import { createClient } from "@supabase/supabase-js";

// ---------- Settings from .env.local ----------

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const demo = {
  userEmail: process.env.DEMO_USER_EMAIL,
  userPassword: process.env.DEMO_USER_PASSWORD,
  adminEmail: process.env.DEMO_ADMIN_EMAIL,
  adminPassword: process.env.DEMO_ADMIN_PASSWORD,
};

if (!supabaseUrl || !supabaseKey || Object.values(demo).some((value) => !value)) {
  console.error(
    "Missing values in .env.local. This script needs NEXT_PUBLIC_SUPABASE_URL, " +
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, DEMO_USER_EMAIL, DEMO_USER_PASSWORD, " +
      "DEMO_ADMIN_EMAIL and DEMO_ADMIN_PASSWORD.",
  );
  process.exit(1);
}

// ---------- Helpers ----------

let passed = 0;
let failed = 0;
let skipped = 0;

function check(label, result) {
  if (result) {
    passed++;
    console.log(`PASS  ${label}`);
  } else {
    failed++;
    console.log(`FAIL  ${label}`);
  }
}

// The schedule, favourites and seen list tables may not exists yet. Their checks are skipped until they do
async function tableExists(client, table) {
  const { error } = await client.from(table).select("*").limit(1);
  return !error || !["PGRST205", "42P01"].includes(error.code);
}

function skip(label) {
  skipped++;
  console.log(`SKIP  ${label} (table not made yet)`);
}

// Makes a separate Supabase client for each person so their logins do not mix
async function connectAs(email, password) {
  const client = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

  if (email) {
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) {
      console.error(`Could not log in as ${email}: ${error.message}`);
      process.exit(1);
    }
  }
  return client;
}

// ---------- Connect ----------

const guest = await connectAs(null, null);
const user = await connectAs(demo.userEmail, demo.userPassword);
const admin = await connectAs(demo.adminEmail, demo.adminPassword);

const hasStaffShifts = await tableExists(admin, "staff_shifts");
const hasFavourites = await tableExists(admin, "favourites");

const userId = (await user.auth.getUser()).data.user.id;
const adminId = (await admin.auth.getUser()).data.user.id;

// An animal to use in the checks
const { data: firstAnimal } = await guest
  .from("animals")
  .select("id, name")
  .order("id")
  .limit(1)
  .maybeSingle();

if (!firstAnimal) {
  console.error("Add at least one animal before running this script.");
  process.exit(1);
}

// ---------- Guest ----------

console.log("\nGuest (not logged in)");
{
  const { error } = await guest.from("animals").select("id").limit(1);
  check("can read animals", !error);
}
{
  const { error } = await guest.from("zones").select("id").limit(1);
  check("can read zones", !error);
}
{
  const { error } = await guest.from("animals").insert({ name: "Security check animal" });
  check("cannot add an animal", Boolean(error));
}
if (hasStaffShifts) {
  const { data } = await guest.from("staff_shifts").select("id");
  check("cannot see staff shifts", (data ?? []).length === 0);
} else {
  skip("cannot see staff shifts");
}
{
  const { data } = await guest.from("profiles").select("id");
  check("cannot see any profiles", (data ?? []).length === 0);
}

// ---------- Regular user ----------

console.log("\nRegular user");
{
  const { data } = await user.from("profiles").select("id");
  check("can only see their own profile", data?.length === 1 && data[0].id === userId);
}
{
  const { error } = await user.from("profiles").update({ role: "admin" }).eq("id", userId);
  check("cannot make themselves an admin", Boolean(error));
}
{
  // Saving the same name back changes nothing, even if the rule were broken
  const { data } = await user
    .from("animals")
    .update({ name: firstAnimal.name })
    .eq("id", firstAnimal.id)
    .select("id");
  check("cannot edit an animal", (data ?? []).length === 0);
}
{
  const { error } = await user.from("zones").insert({ name: `Security check ${Date.now()}` });
  check("cannot add a zone", Boolean(error));
}
if (hasStaffShifts) {
  const { data } = await user.from("staff_shifts").select("id");
  check("cannot see staff shifts", (data ?? []).length === 0);
} else {
  skip("cannot see staff shifts");
}
if (!hasFavourites) {
  skip("favourites checks (3)");
} else {
  const { error } = await user
    .from("favourites")
    .insert({ user_id: adminId, animal_id: firstAnimal.id });
  check("cannot add a favourite for someone else", Boolean(error));
}
if (hasFavourites) {
  // Add a favourite, then remove it again if this check added it
  const { data: before } = await user
    .from("favourites")
    .select("animal_id")
    .eq("animal_id", firstAnimal.id);
  const alreadySaved = (before ?? []).length > 0;

  let ok = true;
  if (!alreadySaved) {
    const { error: addError } = await user
      .from("favourites")
      .insert({ user_id: userId, animal_id: firstAnimal.id });
    const { error: removeError } = await user
      .from("favourites")
      .delete()
      .eq("user_id", userId)
      .eq("animal_id", firstAnimal.id);
    ok = !addError && !removeError;
  }
  check("can add and remove their own favourite", ok);
}
if (hasFavourites) {
  const { data } = await user.from("favourites").select("user_id");
  check(
    "only sees their own favourites",
    (data ?? []).every((row) => row.user_id === userId),
  );
}

// ---------- Admin ----------

console.log("\nAdmin");
{
  const { data } = await admin.rpc("is_admin");
  check("is recognised as an admin", data === true);
}
if (hasStaffShifts) {
  const { error } = await admin.from("staff_shifts").select("id");
  check("can see staff shifts", !error);
} else {
  skip("can see staff shifts");
}
{
  const { data } = await admin.from("profiles").select("id");
  check("can see every profile", (data ?? []).length >= 2);
}
{
  // Add a test zone, then delete it straight away
  const { data: zone, error: addError } = await admin
    .from("zones")
    .insert({ name: `Security check ${Date.now()}` })
    .select("id")
    .single();
  const { error: deleteError } = zone
    ? await admin.from("zones").delete().eq("id", zone.id)
    : { error: true };
  check("can add and delete a zone", !addError && !deleteError);
}
{
  const { error } = await admin.from("profiles").update({ role: "user" }).eq("id", adminId);
  check("cannot change roles from the app (only in the SQL Editor)", Boolean(error));
}

// ---------- Result ----------

console.log(`\n${passed} passed, ${failed} failed, ${skipped} skipped`);
process.exit(failed > 0 ? 1 : 0);
