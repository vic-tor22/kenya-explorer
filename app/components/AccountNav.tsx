
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function AccountNav() {
  const router = useRouter();

  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    setSigningOut(true);

    const { error } = await supabase.auth.signOut();

    setSigningOut(false);

    if (error) {
      alert(error.message);
      return;
    }

    setEmail(null);
    router.push("/");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="h-10 w-24 animate-pulse rounded-full bg-gray-200" />
    );
  }

  if (email) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <span
          className="hidden max-w-[180px] truncate text-sm font-medium text-green-800 lg:block"
          title={email}
        >
          {email}
        </span>

        <Link
          href="/dashboard"
          className="rounded-full bg-green-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-900"
        >
          Dashboard
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="rounded-full border border-red-600 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
        >
          {signingOut ? "Signing Out..." : "Sign Out"}
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <Link
        href="/login"
        className="rounded-full border border-green-800 px-4 py-2 text-sm font-semibold text-green-800 transition hover:bg-green-50"
      >
        Sign In
      </Link>

      <Link
        href="/signup"
        className="rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600"
      >
        Sign Up
      </Link>
    </div>
  );
}
