"use client";

/*
 * WildView - Admin Feeding Schedule List
 * Patrick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This component displays feeding schedules for administrators.
 * It receives the schedules from the admin feeding page.
 * Administrators can filter schedules by weekday.
 * The schedules are sorted by day and feeding time.
 * Each schedule includes Edit and Delete actions.
 */

import { useState } from "react";
import Link from "next/link";
import DeleteFeedingButton from "@/components/admin/feeding/DeleteFeedingButton";

// Information needed to display each feeding schedule.
type FeedingTime = {
  id: number;
  day_of_week: string;
  feeding_time: string;
  notes: string | null;
  animal_name: string;
  zone_name: string;
};

// The page passes feeding schedules into this component.
type FeedingScheduleListProps = {
  feedingTimes: FeedingTime[];
};

// Days in their normal weekly order.
const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

// Convert database times into a 12-hour format.
function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);

  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;

  return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

export default function FeedingScheduleList({
  feedingTimes,
}: FeedingScheduleListProps) {
  // Track which weekday is selected.
  const [selectedDay, setSelectedDay] = useState("Monday");

  // Filter schedules by the selected day.
  const filteredFeedings = feedingTimes
    .filter(
      (feeding) =>
        selectedDay === "All Days" || feeding.day_of_week === selectedDay,
    )
    .sort((a, b) => {
      // Sort by weekday first.
      const dayDifference =
        weekdays.indexOf(a.day_of_week) - weekdays.indexOf(b.day_of_week);

      if (dayDifference !== 0) {
        return dayDifference;
      }

      // Sort feeding times from earliest to latest.
      return a.feeding_time.localeCompare(b.feeding_time);
    });

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-semibold text-foreground">
        Feeding Schedules
      </h2>

      {/* Filter schedules by weekday. */}
      <div className="mt-5">
        <label
          htmlFor="admin-feeding-day"
          className="mb-2 block font-medium text-foreground"
        >
          Filter by Day
        </label>

        <select
          id="admin-feeding-day"
          value={selectedDay}
          onChange={(event) => setSelectedDay(event.target.value)}
          className="w-full rounded-lg border border-border bg-surface p-3 text-foreground sm:w-64"
        >
          {weekdays.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}

          <option value="All Days">All Days</option>
        </select>
      </div>

      {/* Display the number of matching schedules. */}
      <p className="mt-4 text-sm text-muted">
        Showing {filteredFeedings.length} of {feedingTimes.length} schedules
      </p>

      {/* Message when no schedules match the selected day. */}
      {filteredFeedings.length === 0 && (
        <div className="mt-4 rounded-lg border border-border bg-surface p-6">
          <p className="text-muted">No feeding schedules found for this day.</p>
        </div>
      )}

      {/* Group the matching schedules by weekday. */}
      {weekdays.map((day) => {
        const dailyFeedings = filteredFeedings.filter(
          (feeding) => feeding.day_of_week === day,
        );

        if (dailyFeedings.length === 0) {
          return null;
        }

        return (
          <div key={day} className="mt-6">
            <h3 className="mb-3 text-xl font-semibold text-foreground">
              {day}
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              {dailyFeedings.map((feeding) => (
                <div
                  key={feeding.id}
                  className="rounded-lg border border-border bg-surface p-5"
                >
                  {/* Animal information */}
                  <h4 className="text-lg font-semibold text-foreground">
                    {feeding.animal_name}
                  </h4>

                  <p className="mt-2 font-medium text-primary">
                    {formatTime(feeding.feeding_time)}
                  </p>

                  <p className="mt-2 text-sm text-muted">
                    Zone: {feeding.zone_name}
                  </p>

                  {/* Optional feeding notes */}
                  {feeding.notes && (
                    <p className="mt-3 text-sm text-muted">{feeding.notes}</p>
                  )}

                  {/* Edit and Delete actions */}
                  <div className="mt-4 flex flex-wrap items-start gap-3">
                    <Link
                      href={`/admin/feeding/${feeding.id}/edit`}
                      className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-dark"
                    >
                      Edit
                    </Link>

                    <DeleteFeedingButton
                      feedingId={feeding.id}
                      animalName={feeding.animal_name}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}
