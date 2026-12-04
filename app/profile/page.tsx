
"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
};

export default function ProfilePage() {
  const router = useRouter();

  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [photoError, setPhotoError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (!active) return;

      if (sessionError || !session) {
        router.replace("/login");
        return;
      }

      setUserId(session.user.id);
      setEmail(session.user.email ?? "");

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, phone, avatar_url")
        .eq("id", session.user.id)
        .maybeSingle();

      if (!active) return;

      if (profileError) {
        setError("Could not load your profile: " + profileError.message);
      } else if (data) {
        const profile = data as Profile;

        setFullName(profile.full_name ?? "");
        setPhone(profile.phone ?? "");

        if (profile.avatar_url) {
          setAvatarUrl(
            `${profile.avatar_url}?updated=${Date.now()}`
          );
          setPhotoError(false);
        } else {
          setAvatarUrl("");
        }
      }

      setLoading(false);
    }

    loadProfile();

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

  async function handlePhotoChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file || !userId) return;

    setMessage("");
    setError("");
    setPhotoError(false);

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be smaller than 2 MB.");
      event.target.value = "";
      return;
    }

    setSaving(true);

    const filePath = `${userId}/profile-photo`;

    try {
      const { error: uploadError } = await supabase.storage
        .from("profile-photos")
        .upload(filePath, file, {
          upsert: true,
          contentType: file.type,
          cacheControl: "0",
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data } = supabase.storage
        .from("profile-photos")
        .getPublicUrl(filePath);

      const newAvatarUrl = data.publicUrl;

      const { data: savedProfile, error: saveError } = await supabase
        .from("profiles")
        .upsert(
          {
            id: userId,
            full_name: fullName.trim(),
            phone: phone.trim(),
            avatar_url: newAvatarUrl,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        )
        .select("avatar_url")
        .single();

      if (saveError) {
        throw new Error(saveError.message);
      }

      if (!savedProfile?.avatar_url) {
        throw new Error("The photo URL was not returned by the database.");
      }

      setAvatarUrl(
        `${savedProfile.avatar_url}?updated=${Date.now()}`
      );

      setPhotoError(false);
      setMessage("Your profile photo has been uploaded and saved.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Photo upload failed."
      );
    } finally {
      setSaving(false);
      event.target.value = "";
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!userId) return;

    setSaving(true);
    setMessage("");
    setError("");

    const { error: saveError } = await supabase
      .from("profiles")
      .upsert(
        {
          id: userId,
          full_name: fullName.trim(),
          phone: phone.trim(),
          avatar_url: avatarUrl.split("?")[0] || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (saveError) {
      setError(saveError.message);
    } else {
      setMessage("Your profile has been saved successfully.");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <p className="text-gray-600 dark:text-gray-300">
          Loading your profile...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-gray-950">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard"
          className="text-sm font-semibold text-green-600 hover:text-green-700"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900 sm:p-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            My Profile
          </h1>

          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Manage your personal information and profile photo.
          </p>

          <div className="my-8 flex flex-col items-center">
            <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-green-100 bg-green-50 dark:border-green-900 dark:bg-green-950">
              {avatarUrl && !photoError ? (
                <img
                  key={avatarUrl}
                  src={avatarUrl}
                  alt="Your profile photo"
                  className="h-full w-full object-cover"
                  onError={() => {
                    setPhotoError(true);
                    setError(
                      "The saved photo URL was found, but the browser could not display the image. Please try uploading it again."
                    );
                  }}
                />
              ) : (
                <span className="text-5xl">👤</span>
              )}
            </div>

            <label className="mt-4 cursor-pointer rounded-lg border border-green-700 px-5 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950">
              {saving ? "Uploading..." : "Upload Profile Photo"}

              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                disabled={saving}
                className="hidden"
              />
            </label>

            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Maximum image size: 2 MB
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                disabled
                className="w-full rounded-lg border border-gray-300 bg-gray-100 px-4 py-3 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Full Name
              </label>

              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Phone Number
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 0712345678"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            {message && (
              <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
                {message}
              </p>
            )}

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
