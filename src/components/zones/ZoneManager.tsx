/**
 * File:        src/components/zones/ZoneManager.tsx
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This component is the admin tool for zones: a form to add or edit a zone, a map preview and a
 * table of every zone. Inputs: what the admin types in the form (name, description and map
 * position) and the Edit and Delete buttons they click. Processing: it loads the zones from
 * /api/zones, sends new zones with POST, changes with PUT and deletions with DELETE, then reloads
 * the list so it always matches the database. Outputs: the form, the map preview, the zone table,
 * and a success or error message after each action.
 */
"use client";

import { useEffect, useState, type SubmitEvent } from "react";
import ZooMap from "./ZooMap";
import type { ZoneWithCount } from "@/lib/zones";

// ---------- Types and helpers ----------

// Form fields are kept as text while the admin types, and turned into numbers when saving
type ZoneForm = {
  name: string;
  description: string;
  map_x: string;
  map_y: string;
};

const EMPTY_FORM: ZoneForm = { name: "", description: "", map_x: "", map_y: "" };

const inputClasses =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/30";

// Gets the latest list of zones from the API
async function fetchZones(): Promise<ZoneWithCount[]> {
  const response = await fetch("/api/zones", { cache: "no-store" });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Could not load zones.");
  }
  return data.zones;
}

export default function ZoneManager() {
  // ---------- State ----------

  const [zones, setZones] = useState<ZoneWithCount[]>([]);
  const [form, setForm] = useState<ZoneForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Load the zones when the page opens
  useEffect(() => {
    fetchZones()
      .then(setZones)
      .catch((error: Error) => setErrorMessage(error.message))
      .finally(() => setLoading(false));
  }, []);

  // ---------- Form ----------

  function updateField(name: keyof ZoneForm, value: string) {
    setForm({ ...form, [name]: value });
  }

  function startEditing(zone: ZoneWithCount) {
    setEditingId(zone.id);
    setForm({
      name: zone.name,
      description: zone.description ?? "",
      map_x: zone.map_x === null ? "" : String(zone.map_x),
      map_y: zone.map_y === null ? "" : String(zone.map_y),
    });
    setMessage("");
    setErrorMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrorMessage("");
  }

  // Adds a new zone (POST) or saves changes to the zone being edited (PUT)
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setErrorMessage("");

    const zoneData = {
      name: form.name,
      description: form.description,
      map_x: form.map_x === "" ? null : Number(form.map_x),
      map_y: form.map_y === "" ? null : Number(form.map_y),
    };

    const isNewZone = editingId === null;

    try {
      const response = await fetch(isNewZone ? "/api/zones" : `/api/zones/${editingId}`, {
        method: isNewZone ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(zoneData),
      });
      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.error ?? "Could not save the zone.");
        return;
      }

      setMessage(isNewZone ? `Added ${data.zone.name}.` : `Saved changes to ${data.zone.name}.`);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setZones(await fetchZones());
    } catch {
      setErrorMessage("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  // ---------- Delete ----------

  async function handleDelete(zone: ZoneWithCount) {
    if (!window.confirm(`Delete ${zone.name}? This cannot be undone.`)) {
      return;
    }

    setMessage("");
    setErrorMessage("");

    try {
      const response = await fetch(`/api/zones/${zone.id}`, { method: "DELETE" });
      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.error ?? "Could not delete the zone.");
        return;
      }

      setMessage(`Deleted ${zone.name}.`);
      if (editingId === zone.id) {
        cancelEditing();
      }
      setZones(await fetchZones());
    } catch {
      setErrorMessage("Could not reach the server. Please try again.");
    }
  }

  // ---------- Page ----------

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-2">
      {/* Add or edit form */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5 text-zinc-900"
      >
        <h2 className="text-xl font-semibold">
          {editingId === null ? "Add a zone" : `Edit ${form.name || "zone"}`}
        </h2>

        <label className="flex flex-col gap-1 text-sm font-medium">
          Name
          <input
            type="text"
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            required
            minLength={2}
            maxLength={60}
            className={inputClasses}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium">
          Description
          <textarea
            value={form.description}
            onChange={(event) => updateField("description", event.target.value)}
            maxLength={500}
            rows={3}
            className={inputClasses}
          />
        </label>

        <fieldset className="grid grid-cols-2 gap-4">
          <legend className="mb-1 text-sm font-medium">
            Map position (0 to 100, leave empty to keep it off the map)
          </legend>
          <label className="flex flex-col gap-1 text-sm">
            Across (0 is the left edge)
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              value={form.map_x}
              onChange={(event) => updateField("map_x", event.target.value)}
              className={inputClasses}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Down (0 is the top edge)
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              value={form.map_y}
              onChange={(event) => updateField("map_y", event.target.value)}
              className={inputClasses}
            />
          </label>
        </fieldset>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
          >
            {saving ? "Saving..." : editingId === null ? "Add zone" : "Save changes"}
          </button>
          {editingId !== null && (
            <button
              type="button"
              onClick={cancelEditing}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100"
            >
              Cancel
            </button>
          )}
        </div>

        {message && (
          <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
            {message}
          </p>
        )}
        {errorMessage && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {errorMessage}
          </p>
        )}
      </form>

      {/* Map preview so admins can see where each zone sits */}
      <div>
        <h2 className="mb-3 text-xl font-semibold">Map preview</h2>
        <ZooMap zones={zones} />
      </div>

      {/* Table of zones */}
      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white text-zinc-900 lg:col-span-2">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 text-zinc-700">
            <tr>
              <th className="px-4 py-3 font-semibold">Zone</th>
              <th className="px-4 py-3 font-semibold">Animals</th>
              <th className="px-4 py-3 font-semibold">Map position</th>
              <th className="px-4 py-3 font-semibold">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {loading && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-zinc-500">
                  Loading zones...
                </td>
              </tr>
            )}
            {!loading && zones.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-zinc-500">
                  No zones yet. Add the first one with the form above.
                </td>
              </tr>
            )}
            {zones.map((zone) => (
              <tr key={zone.id} className={editingId === zone.id ? "bg-green-50" : ""}>
                <td className="px-4 py-3 font-medium">{zone.name}</td>
                <td className="px-4 py-3">{zone.animal_count}</td>
                <td className="px-4 py-3">
                  {zone.map_x === null || zone.map_y === null
                    ? "Not on map"
                    : `${zone.map_x} across, ${zone.map_y} down`}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => startEditing(zone)}
                    className="rounded-lg px-3 py-1 font-medium text-green-800 hover:bg-green-100"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(zone)}
                    className="ml-2 rounded-lg px-3 py-1 font-medium text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
