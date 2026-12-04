
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type TravelPlan = {
  id: number;
  destination: string;
  activity: string;
  travel_date: string | null;
  travel_time: string | null;
  notes: string | null;
};

export default function DashboardPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [plans, setPlans] = useState<TravelPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [today, setToday] = useState("");
  const [photoError, setPhotoError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      const now = new Date();

      const localToday = `${now.getFullYear()}-${String(
        now.getMonth() + 1
      ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

      if (active) setToday(localToday);

      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (!active) return;

      if (sessionError || !session) {
        router.replace("/login");
        return;
      }

      setEmail(session.user.email ?? "");

      // Load the user's saved profile photo.
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("avatar_url")
        .eq("id", session.user.id)
        .maybeSingle();

      if (!active) return;

      if (profileError) {
        setMessage(profileError.message);
      } else if (profile?.avatar_url) {
        const photoUrl = profile.avatar_url.split("?")[0];
        setAvatarUrl(`${photoUrl}?updated=${Date.now()}`);
        setPhotoError(false);
      } else {
        setAvatarUrl("");
      }

      // Load the user's travel plans.
      const { data, error } = await supabase
        .from("travel_plans")
        .select("*")
        .eq("user_id", session.user.id)
        .order("travel_date", { ascending: true });

      if (!active) return;

      if (error) {
        setMessage(error.message);
      } else {
        setPlans((data ?? []) as TravelPlan[]);
      }

      setLoading(false);
    }

    loadDashboard();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.replace("/login");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
      return;
    }

    router.replace("/login");
    router.refresh();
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

  const upcomingPlans = plans.filter((plan) => {
    if (!plan.travel_date || !today) return false;
    return plan.travel_date >= today;
  });

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <p className="text-gray-600 dark:text-gray-300">
          Loading your dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl">

        <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/"
              className="text-sm font-semibold text-green-600 hover:text-green-700"
            >
              ← Back to Kenya Explorer
            </Link>

            <h1 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
              My Account Dashboard
            </h1>

            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Welcome back! Manage your account and travel journeys.
            </p>
          </div>

          <button
            onClick={signOut}
            className="rounded-lg border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
          >
            Sign Out
          </button>
        </header>

        <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-900">
          <div className="flex items-center gap-4">

            {avatarUrl && !photoError ? (
              <img
                src={avatarUrl}
                alt="Your profile"
                onError={() => setPhotoError(true)}
                className="h-16 w-16 rounded-full border-2 border-green-500 object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl dark:bg-green-950">
                👤
              </div>
            )}

            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Signed in as
              </p>

              <h2 className="break-all text-lg font-bold text-gray-900 dark:text-white">
                {email}
              </h2>

              <p className="mt-1 text-sm text-green-600">
                Active account
              </p>

              <Link
                href="/profile"
                className="mt-2 inline-block text-sm font-semibold text-green-600 hover:underline"
              >
                Edit Profile
              </Link>
            </div>
          </div>
        </section>

        <section className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Travel Plans
            </p>

            <h3 className="mt-3 text-4xl font-bold text-gray-900 dark:text-white">
              {plans.length}
            </h3>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              All your saved journeys
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Upcoming Trips
            </p>

            <h3 className="mt-3 text-4xl font-bold text-green-600">
              {upcomingPlans.length}
            </h3>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Journeys scheduled for today or later
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Account Status
            </p>

            <h3 className="mt-3 text-2xl font-bold text-green-600">
              Active
            </h3>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Your account is signed in
            </p>
          </div>

        </section>

        <section className="mb-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">

          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Upcoming Trips
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Your next scheduled travel activities.
              </p>
            </div>

            <Link
              href="/#travel-planner"
              className="rounded-lg bg-green-600 px-5 py-3 text-center text-sm font-semibold text-white hover:bg-green-700"
            >
              Manage Travel Plans
            </Link>
          </div>

          {upcomingPlans.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center dark:border-gray-600">
              <div className="mb-3 text-4xl">🧳</div>

              <h3 className="font-semibold text-gray-900 dark:text-white">
                No upcoming trips
              </h3>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Add a travel activity to start planning your next journey.
              </p>

              <Link
                href="/#travel-planner"
                className="mt-5 inline-block rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
              >
                Plan a Journey
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="rounded-xl border border-gray-200 p-4 dark:border-gray-700"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-green-100 text-xl dark:bg-green-950">
                      📍
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-gray-900 dark:text-white">
                        {plan.activity}
                      </h3>

                      <p className="mt-1 text-sm font-medium text-green-700 dark:text-green-400">
                        {plan.destination}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-3 text-sm text-gray-500 dark:text-gray-400">
                        <span>📅 {formatDate(plan.travel_date)}</span>

                        {plan.travel_time && (
                          <span>
                            🕒 {plan.travel_time.slice(0, 5)}
                          </span>
                        )}
                      </div>

                      {plan.notes && (
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                          {plan.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <h2 className="mb-5 text-xl font-bold text-gray-900 dark:text-white">
            Quick Actions
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">

            <Link
              href="/#travel-planner"
              className="rounded-xl border border-gray-200 p-5 transition hover:border-green-500 hover:bg-green-50 dark:border-gray-700 dark:hover:bg-green-950"
            >
              <div className="text-2xl">🗺️</div>

              <h3 className="mt-3 font-bold text-gray-900 dark:text-white">
                Plan a Journey
              </h3>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Explore destinations and add travel activities.
              </p>
            </Link>

            <Link
              href="/#travel-planner"
              className="rounded-xl border border-gray-200 p-5 transition hover:border-green-500 hover:bg-green-50 dark:border-gray-700 dark:hover:bg-green-950"
            >
              <div className="text-2xl">🧳</div>

              <h3 className="mt-3 font-bold text-gray-900 dark:text-white">
                My Travel Plans
              </h3>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                View, edit and remove your saved itineraries.
              </p>
            </Link>

          </div>
        </section>

        {message && (
          <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {message}
          </p>
        )}

        <footer className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
          Kenya Explorer · Your personal travel dashboard
        </footer>

      </div>
    </main>
  );
}
