
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { SelectedPlace } from "./KenyaMap";
import { supabase } from "../../lib/supabase";

type TravelPlannerProps = {
  selectedPlace: SelectedPlace | null;
};

type TripActivity = {
  id: number;
  destination: string;
  activity: string;
  travel_date: string | null;
  travel_time: string | null;
  notes: string | null;
  reminder_at: string | null;
  reminder_enabled: boolean;
};

export default function TravelPlanner({ selectedPlace }: TravelPlannerProps) {
  const [activity, setActivity] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderAt, setReminderAt] = useState("");

  const [activities, setActivities] = useState<TripActivity[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [editDestination, setEditDestination] = useState("");
  const [editActivity, setEditActivity] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editReminderEnabled, setEditReminderEnabled] = useState(false);
  const [editReminderAt, setEditReminderAt] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);
  const [message, setMessage] = useState("");

  const [notificationPermission, setNotificationPermission] =
    useState("unsupported");

  const [reminderAlert, setReminderAlert] = useState<{
    id: number;
    title: string;
    destination: string;
  } | null>(null);

  const notifiedReminders = useRef(new Set<number>());

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  async function enableBrowserNotifications() {
    if (!("Notification" in window)) {
      setNotificationPermission("unsupported");
      setMessage("This browser does not support notifications.");
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);

      if (permission === "granted") {
        setMessage("Browser notifications enabled successfully!");

        new Notification("Kenya Explorer", {
          body: "You will receive trip reminder notifications while the website is open.",
        });
      } else if (permission === "denied") {
        setMessage(
          "Notifications were blocked. You can change this in your browser site settings."
        );
      } else {
        setMessage("Notification permission was not granted.");
      }
    } catch {
      setMessage("Unable to enable browser notifications.");
    }
  }

  useEffect(() => {
    if (selectedPlace?.name) {
      setDestination(selectedPlace.name);
    }
  }, [selectedPlace]);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;

      if (error) setMessage(error.message);

      setUserId(data.session?.user.id ?? null);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadActivities() {
      if (!userId) {
        setActivities([]);
        return;
      }

      setRefreshing(true);
      setMessage("");

      const { data, error } = await supabase
        .from("travel_plans")
        .select("*")
        .eq("user_id", userId)
        .order("travel_date", { ascending: true });

      if (!active) return;

      if (error) {
        setMessage(error.message);
      } else {
        setActivities((data ?? []) as TripActivity[]);
      }

      setRefreshing(false);
    }

    loadActivities();

    return () => {
      active = false;
    };
  }, [userId, refreshKey]);

  // Check saved reminders every 15 seconds while the website is open.
  useEffect(() => {
    if (!userId || activities.length === 0) return;

    function checkReminders() {
      const now = Date.now();

      for (const item of activities) {
        if (
          !item.reminder_enabled ||
          !item.reminder_at ||
          notifiedReminders.current.has(item.id)
        ) {
          continue;
        }

        const reminderTime = new Date(item.reminder_at).getTime();

        if (Number.isNaN(reminderTime) || reminderTime > now) {
          continue;
        }

        notifiedReminders.current.add(item.id);

        setReminderAlert({
          id: item.id,
          title: item.activity,
          destination: item.destination,
        });

        if (
          typeof window !== "undefined" &&
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          const notification = new Notification(
            "Trip Reminder - Kenya Explorer",
            {
              body: `${item.activity} at ${item.destination}`,
              icon: "/favicon.ico",
            }
          );

          notification.onclick = () => {
            window.focus();
            notification.close();
          };
        }
      }
    }

    checkReminders();

    const interval = window.setInterval(checkReminders, 15000);

    return () => window.clearInterval(interval);
  }, [activities, userId]);

  // Safely convert a local datetime value into an ISO timestamp.
  function getReminderISO(value: string): string | null {
    if (!value) return null;

    const parsedDate = new Date(value);

    if (Number.isNaN(parsedDate.getTime())) {
      return null;
    }

    return parsedDate.toISOString();
  }

  async function addActivity() {
    if (!destination.trim()) {
      setMessage("Please enter or select a destination.");
      return;
    }

    if (!activity.trim() || !date) {
      setMessage("Please enter an activity and travel date.");
      return;
    }

    if (!userId) {
      setMessage("Please sign in before adding travel activities.");
      return;
    }

    let reminderISO: string | null = null;

    if (reminderEnabled) {
      reminderISO = getReminderISO(reminderAt);

      if (!reminderISO) {
        setMessage("Please select a valid reminder date and time.");
        return;
      }

      if (new Date(reminderISO).getTime() <= Date.now()) {
        setMessage("Please choose a reminder time in the future.");
        return;
      }
    }

    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .from("travel_plans")
      .insert({
        user_id: userId,
        destination: destination.trim(),
        activity: activity.trim(),
        travel_date: date,
        travel_time: time || null,
        notes: notes.trim() || null,
        reminder_enabled: reminderEnabled,
        reminder_at: reminderISO,
      })
      .select()
      .single();

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setActivities((previous) =>
      [...previous, data as TripActivity].sort((a, b) =>
        (a.travel_date ?? "").localeCompare(b.travel_date ?? "")
      )
    );

    setActivity("");
    setDate("");
    setTime("");
    setNotes("");
    setReminderEnabled(false);
    setReminderAt("");

    setMessage("Travel plan saved successfully!");
  }

  function startEditing(item: TripActivity) {
    setEditingId(item.id);
    setEditDestination(item.destination);
    setEditActivity(item.activity);
    setEditDate(item.travel_date ?? "");
    setEditTime(item.travel_time?.slice(0, 5) ?? "");
    setEditNotes(item.notes ?? "");
    setEditReminderEnabled(item.reminder_enabled ?? false);

    if (item.reminder_at) {
      const localDate = new Date(item.reminder_at);

      if (!Number.isNaN(localDate.getTime())) {
        const offset = localDate.getTimezoneOffset();
        const localValue = new Date(
          localDate.getTime() - offset * 60000
        )
          .toISOString()
          .slice(0, 16);

        setEditReminderAt(localValue);
      } else {
        setEditReminderAt("");
      }
    } else {
      setEditReminderAt("");
    }

    setMessage("");
  }

  function cancelEditing() {
    setEditingId(null);
    setEditDestination("");
    setEditActivity("");
    setEditDate("");
    setEditTime("");
    setEditNotes("");
    setEditReminderEnabled(false);
    setEditReminderAt("");
  }

  async function saveEdit(id: number) {
    if (!userId) return;

    if (!editDestination.trim()) {
      setMessage("Please enter a destination.");
      return;
    }

    if (!editActivity.trim() || !editDate) {
      setMessage("Please enter an activity and travel date.");
      return;
    }

    let reminderISO: string | null = null;

    if (editReminderEnabled) {
      reminderISO = getReminderISO(editReminderAt);

      if (!reminderISO) {
        setMessage("Please select a valid reminder date and time.");
        return;
      }

      if (new Date(reminderISO).getTime() <= Date.now()) {
        setMessage("Please choose a reminder time in the future.");
        return;
      }
    }

    setSavingEdit(true);
    setMessage("");

    const { data, error } = await supabase
      .from("travel_plans")
      .update({
        destination: editDestination.trim(),
        activity: editActivity.trim(),
        travel_date: editDate,
        travel_time: editTime || null,
        notes: editNotes.trim() || null,
        reminder_enabled: editReminderEnabled,
        reminder_at: reminderISO,
      })
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();

    setSavingEdit(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    notifiedReminders.current.delete(id);

    setActivities((previous) =>
      previous
        .map((item) => (item.id === id ? (data as TripActivity) : item))
        .sort((a, b) =>
          (a.travel_date ?? "").localeCompare(b.travel_date ?? "")
        )
    );

    cancelEditing();
    setMessage("Travel plan updated successfully!");
  }

  async function removeActivity(id: number) {
    if (!userId) return;

    setDeletingId(id);
    setMessage("");

    const { error } = await supabase
      .from("travel_plans")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    setDeletingId(null);

    if (error) {
      setMessage(error.message);
      return;
    }

    notifiedReminders.current.delete(id);
    setActivities((previous) => previous.filter((item) => item.id !== id));

    if (editingId === id) cancelEditing();
    if (reminderAlert?.id === id) setReminderAlert(null);

    setMessage("Travel plan removed successfully.");
  }

  function refreshPlans() {
    setRefreshKey((previous) => previous + 1);
  }

  function formatDate(value: string | null) {
    if (!value) return "Date not specified";

    const parsed = new Date(`${value}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return value;

    return parsed.toLocaleDateString("en-KE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function formatReminder(value: string | null) {
    if (!value) return "";

    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) return "Invalid reminder date";

    return parsed.toLocaleString("en-KE", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <section
      id="travel-planner"
      className="mt-12 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900"
    >
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-green-600">
          Plan your journey
        </p>

        <h2 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
          Travel Planner
        </h2>

        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Organise your activities and create your own travel itinerary.
        </p>

        {selectedPlace && (
          <p className="mt-3 text-sm font-medium text-green-700 dark:text-green-400">
            Selected map location: {selectedPlace.name}
          </p>
        )}
      </div>

      {authLoading ? (
        <p className="rounded-lg bg-gray-100 p-4 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">
          Checking your account...
        </p>
      ) : !userId ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-6 text-center dark:border-gray-600">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Sign in to use your Travel Planner
          </h3>

          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Create an account or sign in to save and manage your personal travel plans.
          </p>

          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/login"
              className="rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              Sign In
            </Link>

            <Link
              href="/signup"
              className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-white dark:hover:bg-gray-800"
            >
              Create Account
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-6 rounded-lg bg-green-50 p-3 text-sm text-green-800 dark:bg-green-950 dark:text-green-300">
            You are signed in. Your travel plans are saved privately to your account.
          </div>

          <div className="mb-8 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Browser Notifications
                </h3>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                  Allow your browser to display trip reminders.
                </p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Status: {notificationPermission}
                </p>
              </div>

              <button
                onClick={enableBrowserNotifications}
                disabled={
                  notificationPermission === "granted" ||
                  notificationPermission === "unsupported"
                }
                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {notificationPermission === "granted"
                  ? "Notifications Enabled"
                  : notificationPermission === "unsupported"
                  ? "Not Supported"
                  : "Enable Notifications"}
              </button>
            </div>
          </div>

          {reminderAlert && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold">🔔 Your trip reminder</h3>
                  <p className="mt-2 text-sm font-semibold">
                    {reminderAlert.title}
                  </p>
                  <p className="mt-1 text-sm">
                    Destination: {reminderAlert.destination}
                  </p>
                  <p className="mt-2 text-xs">
                    Your scheduled reminder time has arrived.
                  </p>
                </div>

                <button
                  onClick={() => setReminderAlert(null)}
                  className="rounded-lg border border-amber-400 px-3 py-1 text-sm font-semibold hover:bg-amber-100 dark:hover:bg-amber-900"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-700">
            <h3 className="mb-5 text-lg font-bold text-gray-900 dark:text-white">
              Add a Travel Activity
            </h3>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                  Destination
                </label>
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Diani Beach, Mombasa"
                  className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                  Activity
                </label>
                <input
                  type="text"
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
                  placeholder="e.g. Visit a national park"
                  className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                  Travel date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                  Time
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:text-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                  Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Additional information"
                  className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:text-white"
                />
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-amber-50 p-4 dark:bg-amber-950/30">
              <label className="flex items-center gap-3 text-sm font-semibold text-gray-800 dark:text-gray-200">
                <input
                  type="checkbox"
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                  className="h-4 w-4 accent-green-600"
                />
                Enable trip reminder
              </label>

              {reminderEnabled && (
                <div className="mt-4">
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                    Remind me on
                  </label>
                  <input
                    type="datetime-local"
                    value={reminderAt}
                    onChange={(e) => setReminderAt(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                  />
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Choose a date and time in the future.
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={addActivity}
              disabled={loading}
              className="mt-5 rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Saving..." : "+ Add to Itinerary"}
            </button>
          </div>

          <div id="my-travel-plans" className="mt-10">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-green-600">
                  Your saved journeys
                </p>
                <h3 className="mt-1 text-xl font-bold text-gray-900 dark:text-white">
                  My Travel Plans ({activities.length})
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  View, edit and manage all your saved travel activities.
                </p>
              </div>

              <button
                onClick={refreshPlans}
                disabled={refreshing}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-600 dark:text-white dark:hover:bg-gray-800"
              >
                {refreshing ? "Refreshing..." : "↻ Refresh Plans"}
              </button>
            </div>

            {refreshing && activities.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center dark:border-gray-600">
                Loading your saved travel plans...
              </div>
            ) : activities.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center dark:border-gray-600">
                <div className="mb-3 text-4xl">🧳</div>
                <h4 className="font-semibold text-gray-900 dark:text-white">
                  No travel plans yet
                </h4>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Your saved travel activities will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {activities.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-gray-200 p-5 transition hover:border-green-400 dark:border-gray-700 dark:hover:border-green-600"
                  >
                    {editingId === item.id ? (
                      <div>
                        <h4 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">
                          Edit Travel Plan
                        </h4>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                              Destination
                            </label>
                            <input
                              type="text"
                              value={editDestination}
                              onChange={(e) => setEditDestination(e.target.value)}
                              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-900 dark:border-gray-600 dark:text-white"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                              Activity
                            </label>
                            <input
                              type="text"
                              value={editActivity}
                              onChange={(e) => setEditActivity(e.target.value)}
                              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-900 dark:border-gray-600 dark:text-white"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                              Travel date
                            </label>
                            <input
                              type="date"
                              value={editDate}
                              onChange={(e) => setEditDate(e.target.value)}
                              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-900 dark:border-gray-600 dark:text-white"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                              Time
                            </label>
                            <input
                              type="time"
                              value={editTime}
                              onChange={(e) => setEditTime(e.target.value)}
                              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-900 dark:border-gray-600 dark:text-white"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                              Notes
                            </label>
                            <input
                              type="text"
                              value={editNotes}
                              onChange={(e) => setEditNotes(e.target.value)}
                              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-900 dark:border-gray-600 dark:text-white"
                            />
                          </div>
                        </div>

                        <div className="mt-5 rounded-xl bg-amber-50 p-4 dark:bg-amber-950/30">
                          <label className="flex items-center gap-3 text-sm font-semibold text-gray-800 dark:text-gray-200">
                            <input
                              type="checkbox"
                              checked={editReminderEnabled}
                              onChange={(e) => setEditReminderEnabled(e.target.checked)}
                              className="h-4 w-4 accent-green-600"
                            />
                            Enable trip reminder
                          </label>

                          {editReminderEnabled && (
                            <div className="mt-4">
                              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                                Remind me on
                              </label>
                              <input
                                type="datetime-local"
                                value={editReminderAt}
                                onChange={(e) => setEditReminderAt(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                              />
                            </div>
                          )}
                        </div>

                        <div className="mt-5 flex flex-wrap gap-3">
                          <button
                            onClick={() => saveEdit(item.id)}
                            disabled={savingEdit}
                            className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                          >
                            {savingEdit ? "Saving..." : "Save Changes"}
                          </button>

                          <button
                            onClick={cancelEditing}
                            disabled={savingEdit}
                            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-white"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div className="flex-1">
                          <div className="flex items-start gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-green-100 text-xl dark:bg-green-950">
                              📍
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-900 dark:text-white">
                                {item.activity}
                              </h4>
                              <p className="mt-1 text-sm font-semibold text-green-700 dark:text-green-400">
                                {item.destination}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-3 text-sm text-gray-600 dark:text-gray-300">
                            <span className="rounded-lg bg-gray-100 px-3 py-2 dark:bg-gray-800">
                              📅 {formatDate(item.travel_date)}
                            </span>

                            {item.travel_time && (
                              <span className="rounded-lg bg-gray-100 px-3 py-2 dark:bg-gray-800">
                                🕒 {item.travel_time.slice(0, 5)}
                              </span>
                            )}
                          </div>

                          {item.reminder_enabled && item.reminder_at ? (
                            <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
                              🔔 Reminder set for {formatReminder(item.reminder_at)}
                            </div>
                          ) : (
                            <div className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                              🔕 No reminder enabled
                            </div>
                          )}

                          {item.notes && (
                            <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                              <span className="font-semibold">Notes: </span>
                              {item.notes}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2 sm:flex-col">
                          <button
                            onClick={() => startEditing(item)}
                            className="rounded-lg border border-green-200 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-50 dark:border-green-900 dark:text-green-400"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => removeActivity(item.id)}
                            disabled={deletingId === item.id}
                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900"
                          >
                            {deletingId === item.id ? "Removing..." : "Remove"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {message && (
        <p className="mt-5 rounded-lg bg-gray-100 p-3 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-200">
          {message}
        </p>
      )}
    </section>
  );
}
