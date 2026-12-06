/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 5, 2026
 *
 * This script tests that the animal API works when many requests happen at once.
 * Its inputs are the Supabase settings and the demo admin login from .env.local.
 * It logs in as the admin and sends groups of 20 requests at the same time.
 * It checks that duplicates are blocked, nothing crashes and guests can't make changes.
 * It prints PASS or FAIL for each check and deletes everything it added at the end.
 *
 * Run it with:  node --env-file=.env.local scripts/concurrent-write-test.mjs
 */

import { createServerClient } from "@supabase/ssr";

// settings
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const adminEmail = process.env.DEMO_ADMIN_EMAIL;
const adminPassword = process.env.DEMO_ADMIN_PASSWORD;
const appUrl = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

const burstSize = 20;
const testName = `Concurrency Test ${Date.now()}`;

if (!supabaseUrl || !supabaseKey || !adminEmail || !adminPassword) {
  console.error(
    "Missing values in .env.local. This script needs NEXT_PUBLIC_SUPABASE_URL, " +
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, DEMO_ADMIN_EMAIL and DEMO_ADMIN_PASSWORD.",
  );
  process.exit(1);
}

// pass and fail counters
let passed = 0;
let failed = 0;

const check = (label, result) => {
  if (result) {
    passed++;
    console.log(`PASS  ${label}`);
  } else {
    failed++;
    console.log(`FAIL  ${label}`);
  }
};

// logging in as the admin
const cookieJar = new Map();

const logIn = async () => {
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => [...cookieJar].map(([name, value]) => ({ name, value })),
      setAll: (cookies) =>
        cookies.forEach(({ name, value }) =>
          value ? cookieJar.set(name, value) : cookieJar.delete(name),
        ),
    },
  });

  const { error } = await supabase.auth.signInWithPassword({
    email: adminEmail,
    password: adminPassword,
  });

  if (error || cookieJar.size === 0) {
    console.error(`Could not log in as ${adminEmail}: ${error ? error.message : "no session"}`);
    process.exit(1);
  }
};

// sends one request to the api
const send = async (method, path, body, asAdmin = true) => {
  const headers = { "Content-Type": "application/json" };
  if (asAdmin) {
    headers.Cookie = [...cookieJar].map(([name, value]) => `${name}=${value}`).join("; ");
  }

  try {
    const response = await fetch(`${appUrl}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => null);
    return { status: response.status, data };
  } catch {
    return { status: 0, data: null };
  }
};

// sends 20 requests at the same time
const burst = async (label, makeRequest) => {
  const start = performance.now();
  const results = await Promise.all(Array.from({ length: burstSize }, (_, i) => makeRequest(i)));
  const time = Math.round(performance.now() - start);

  const counts = {};
  results.forEach((result) => {
    counts[result.status] = (counts[result.status] ?? 0) + 1;
  });
  console.log(`\n${label}: ${burstSize} requests in ${time} ms, status codes ${JSON.stringify(counts)}`);

  return { results, counts };
};

// finds the test animals
const findTestAnimals = async () => {
  const { data } = await send("GET", `/api/animals?search=${encodeURIComponent(testName)}&limit=48`, null, false);
  return data?.animals ?? [];
};

const testAnimal = (name) => ({
  name,
  species: "Testus concurrentus",
  category: "Mammal",
  description: "Made by the concurrent-write test and deleted at the end.",
});

// the tests
const runTests = async () => {
  await logIn();
  console.log(`Testing ${appUrl} as ${adminEmail}`);

  // test 1: same animal added 20 times
  const duplicates = await burst("Same animal added 20 times", () =>
    send("POST", "/api/animals", testAnimal(testName)),
  );
  check("exactly 1 request saved the animal (201)", duplicates.counts[201] === 1);
  check(`the other ${burstSize - 1} were rejected as duplicates (409)`, duplicates.counts[409] === burstSize - 1);
  check("no request crashed (no 500s or failed connections)", !duplicates.counts[500] && !duplicates.counts[0]);

  const saved = (await findTestAnimals()).filter((animal) => animal.name === testName);
  check("the database holds exactly 1 copy", saved.length === 1);

  const animalId = duplicates.results.find((result) => result.status === 201)?.data?.id;
  if (!animalId) {
    console.log("\nNo animal was saved, so the remaining tests are skipped.");
    return;
  }

  // test 2: same animal edited 20 times
  const edits = await burst("Same animal edited 20 times", (i) =>
    send("PATCH", `/api/animals/${animalId}`, { description: `Edit number ${i + 1}` }),
  );
  check(`all ${burstSize} edits succeeded (200)`, edits.counts[200] === burstSize);

  const { data: afterEdits } = await send("GET", `/api/animals/${animalId}`, null, false);
  check(
    "the animal ends with one complete edit, not a mix",
    /^Edit number \d+$/.test(afterEdits?.description ?? ""),
  );

  // test 3: 20 different animals added
  const many = await burst("20 different animals added", (i) =>
    send("POST", "/api/animals", testAnimal(`${testName} ${i + 1}`)),
  );
  check(`all ${burstSize} were saved (201)`, many.counts[201] === burstSize);

  // test 4: guest tries to add 20 animals
  const guest = await burst("Guest tries to add 20 animals", (i) =>
    send("POST", "/api/animals", testAnimal(`${testName} guest ${i + 1}`), false),
  );
  check(`all ${burstSize} guest requests were blocked (401)`, guest.counts[401] === burstSize);

  // test 5: 20 animals deleted
  const manyIds = many.results.map((result) => result.data?.id).filter(Boolean);
  const deletes = await burst("20 animals deleted", (i) =>
    manyIds[i] ? send("DELETE", `/api/animals/${manyIds[i]}`) : Promise.resolve({ status: 0 }),
  );
  check(`all ${burstSize} deletes succeeded (200)`, deletes.counts[200] === burstSize);
};

// deletes any test animals left over
const cleanUp = async () => {
  const leftovers = await findTestAnimals();
  await Promise.all(leftovers.map((animal) => send("DELETE", `/api/animals/${animal.id}`)));

  const remaining = await findTestAnimals();
  check(`clean up removed every test animal (${leftovers.length} found)`, remaining.length === 0);
};

try {
  await runTests();
} finally {
  if (cookieJar.size > 0) {
    await cleanUp();
  }
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exitCode = failed > 0 ? 1 : 0;
}