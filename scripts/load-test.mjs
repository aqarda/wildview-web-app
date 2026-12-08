/*
 * WildView - Public Visitor Load Test
 * Patrick Bouley (Member 2) - Group 8
 *
 * Simulates 20 visitors at once, then 40 visitors at once.
 * Uses only GET requests so no database records are changed.
 *
 * Run from project root:
 *   node scripts/load-test.mjs
 *   node scripts/load-test.mjs http://localhost:3000
 *   node scripts/load-test.mjs https://your-preview-url.vercel.app
 *
 * Requires Node.js 20+ (built-in fetch).
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { performance } from "node:perf_hooks";

// Pass a URL as the first argument, or test the local Next.js server.
const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/+$/, "");
const rounds = 3;
const timeoutMs = 15000;
const pauseBetweenRoundsMs = 1000;

// All routes are public and read-only.
// This list intentionally avoids login, user data, and mutation endpoints.
const routes = [
  "/",
  "/animals",
  "/feeding",
  "/zones",
  "/api/animals?page=1&limit=12",
  "/api/zones",
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulate one visitor making one GET request.
async function requestPage(pathname, users, round, visitor) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const started = performance.now();

  try {
    const response = await fetch(`${baseUrl}${pathname}`, {
      method: "GET",
      signal: controller.signal,
      redirect: "follow",
      headers: { "User-Agent": "WildView-Student-Load-Test/1.0" },
    });

    // Read the response fully, so timing includes downloading the content.
    await response.arrayBuffer();

    return {
      users,
      round,
      visitor,
      path: pathname,
      status: response.status,
      durationMs: Math.round(performance.now() - started),
      success: response.ok,
      error: response.ok ? "" : `HTTP ${response.status}`,
    };
  } catch (error) {
    return {
      users,
      round,
      visitor,
      path: pathname,
      status: 0,
      durationMs: Math.round(performance.now() - started),
      success: false,
      error: error instanceof Error ? error.message : "Request failed",
    };
  } finally {
    clearTimeout(timeout);
  }
}

// Find a percentile from sorted response times.
function percentile(values, percent) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.ceil((percent / 100) * sorted.length) - 1;
  return sorted[Math.max(0, index)];
}

// Summarize results for a single concurrency level.
function summarize(users, results, elapsedMs) {
  const times = results.map((result) => result.durationMs);
  const passed = results.filter((result) => result.success).length;
  const statuses = {};

  for (const result of results) {
    statuses[result.status] = (statuses[result.status] ?? 0) + 1;
  }

  return {
    concurrentVisitors: users,
    rounds,
    totalRequests: results.length,
    successfulRequests: passed,
    failedRequests: results.length - passed,
    successRatePercent: Number((100 * passed / results.length).toFixed(1)),
    averageResponseMs: Math.round(times.reduce((sum, ms) => sum + ms, 0) / times.length),
    medianResponseMs: percentile(times, 50),
    p95ResponseMs: percentile(times, 95),
    maxResponseMs: Math.max(...times),
    activeTestDurationMs: Math.round(elapsedMs),
    averageRequestsPerSecond: Number((results.length / (elapsedMs / 1000)).toFixed(2)),
    statusCodes: statuses,
  };
}

async function runLevel(users) {
  console.log(`\n=== ${users} concurrent visitors ===`);
  const allResults = [];
  let activeDurationMs = 0;

  for (let round = 1; round <= rounds; round++) {
    const roundStart = performance.now();

    // All requests in this round begin together.
    const results = await Promise.all(
      Array.from({ length: users }, (_, i) => {
        const visitor = i + 1;
        const pathname = routes[(i + (round - 1)) % routes.length];
        return requestPage(pathname, users, round, visitor);
      }),
    );

    allResults.push(...results);

    const successful = results.filter((result) => result.success).length;
    const roundMs = Math.round(performance.now() - roundStart);
    activeDurationMs += roundMs;
    console.log(
      `Round ${round}: ${successful}/${users} succeeded; round finished in ${roundMs} ms`,
    );

    // Brief rest between rounds. No pause within a round.
    if (round < rounds) await sleep(pauseBetweenRoundsMs);
  }

  const summary = summarize(users, allResults, activeDurationMs);

  console.log(`Total requests: ${summary.totalRequests}`);
  console.log(`Success rate: ${summary.successRatePercent}%`);
  console.log(`Average response: ${summary.averageResponseMs} ms`);
  console.log(`Median response: ${summary.medianResponseMs} ms`);
  console.log(`95th percentile: ${summary.p95ResponseMs} ms`);
  console.log(`Maximum response: ${summary.maxResponseMs} ms`);
  console.log(`Status codes: ${JSON.stringify(summary.statusCodes)}`);

  return { results: allResults, summary };
}

// Escape values for CSV.
function csvValue(value) {
  const string = String(value ?? "");
  return `"${string.replace(/"/g, '""')}"`;
}

async function main() {
  const url = new URL(baseUrl);
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Use an http:// or https:// URL.");
  }

  console.log(`WildView Public Load Test\nTarget: ${baseUrl}`);
  console.log("Read-only GET requests. No database changes.");
  console.log("Please run this only against an app you own or have permission to test.");

  // The tests run sequentially: 20 visitors, then 40.
  const level20 = await runLevel(20);
  await sleep(1500);
  const level40 = await runLevel(40);

  const all = [...level20.results, ...level40.results];
  const summaries = [level20.summary, level40.summary];

  // Save output next to this script in scripts/load-test-results/.
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const outputDir = path.join(scriptDir, "load-test-results");
  await mkdir(outputDir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const csvPath = path.join(outputDir, `wildview-load-${timestamp}.csv`);
  const jsonPath = path.join(outputDir, `wildview-load-${timestamp}-summary.json`);

  const columns = [
    "users", "round", "visitor", "path",
    "status", "durationMs", "success", "error",
  ];

  const csv = [
    columns.join(","),
    ...all.map((row) => columns.map((key) => csvValue(row[key])).join(",")),
  ].join("\n");

  await writeFile(csvPath, csv + "\n", "utf8");
  await writeFile(
    jsonPath,
    JSON.stringify({ target: baseUrl, generatedAt: new Date().toISOString(), summaries }, null, 2) + "\n",
    "utf8",
  );

  console.log("\n=== Comparison ===");
  console.table(summaries.map(({ concurrentVisitors, totalRequests, successRatePercent, averageResponseMs, p95ResponseMs, maxResponseMs }) => ({
    users: concurrentVisitors,
    requests: totalRequests,
    successRate: `${successRatePercent}%`,
    averageMs: averageResponseMs,
    p95Ms: p95ResponseMs,
    maxMs: maxResponseMs,
  })));
  console.log(`Detailed results: ${csvPath}`);
  console.log(`Summary: ${jsonPath}`);

  if (summaries.some((summary) => summary.failedRequests > 0)) {
    process.exitCode = 1;
    console.log("\nSome requests failed; review HTTP statuses and errors in the CSV.");
  } else {
    console.log("\nAll requests succeeded.");
  }
}

main().catch((error) => {
  console.error("Load test could not start:", error.message);
  process.exitCode = 1;
});
