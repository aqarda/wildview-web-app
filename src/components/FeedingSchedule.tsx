"use client";

/*
 * WildView - Feeding Schedule
 * Member 2 - Group 8
 * December 4, 2026
 *
 * This component displays the animal feeding schedules.
 * It receives feeding information from the public feeding page.
 * Visitors can select a day to view its scheduled feedings.
 * React state tracks the selected day and filters the records.
 * Tailwind CSS makes the layout responsive.
 */

import { useState } from "react";

// Information needed to display a feeding schedule.
type FeedingTime = {
  id: number;
  day_of_week: string;
  feeding_time: string;
  notes: string | null;
  animal_name: string;
  zone_name: string;
};

// The page passes the feeding schedules to this component.
type FeedingScheduleProps = {
  feedingTimes: FeedingTime[];
};

// Days in the order they appear throughout the week.
const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

// Convert database time to a readable 12-hour format.
function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);

  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;

  return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

export default function FeedingSchedule({
  feedingTimes,
}: FeedingScheduleProps) {
  // Track the day selected by the visitor.
  const [selectedDay, setSelectedDay] = useState("Monday");

  // Only display feedings for the selected day.
  const dailyFeedings = feedingTimes
    .filter((feeding) => feeding.day_of_week === selectedDay)
    .sort((a, b) => a.feeding_time.localeCompare(b.feeding_time));

  return (
    <div>
      {/* Weekday selection */}
      <div className="mb-6">
        <label
          htmlFor="feeding-day"
          className="mb-2 block font-medium text-foreground"
        >
          Select a Day
        </label>

        <select
          id="feeding-day"
          value={selectedDay}
          onChange={(event) => setSelectedDay(event.target.value)}
          className="w-full rounded-lg border border-border bg-surface p-3 text-foreground sm:w-64"
        >
          {weekdays.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>
      </div>

      {/* Selected day heading */}
      <h2 className="mb-4 text-2xl font-semibold text-foreground">
        {selectedDay} Feedings
      </h2>

      {/* Show a message if there are no feedings that day. */}
      {dailyFeedings.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface p-6">
          <p className="text-muted">
            No feeding sessions are scheduled for this day.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Display each feeding scheduled for the day */}
          {dailyFeedings.map((feeding) => (
            <div
              key={feeding.id}
              className="rounded-lg border border-border bg-surface p-5"
            >
              {/* Feeding time */}
              <p className="font-semibold text-primary">
                {formatTime(feeding.feeding_time)}
              </p>

              {/* Animal name */}
              <h3 className="mt-2 text-xl font-semibold text-foreground">
                {feeding.animal_name}
              </h3>

              {/* Zoo zone */}
              <p className="mt-1 text-muted">Zone: {feeding.zone_name}</p>

              {/* Optional feeding notes */}
              {feeding.notes && (
                <p className="mt-3 text-sm text-muted">{feeding.notes}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Development notice */}
      <p className="mt-6 text-sm text-muted">
        Note: Feeding times are sample schedules for the WildView project and
        are not official Calgary Zoo schedules.
      </p>
    </div>
  );
}
