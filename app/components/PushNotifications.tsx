
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function PushNotifications() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setStatus("Push notifications are not supported by this browser.");
    }
  }, []);

  async function enableNotifications() {
    try {
      setLoading(true);
      setStatus("");

      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        throw new Error("Your browser does not support push notifications.");
      }

      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !sessionData.session) {
        throw new Error("Please sign in before enabling notifications.");
      }

      const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

      if (!publicKey) {
        throw new Error("VAPID public key is missing from .env.local.");
      }

      const permission = await Notification.requestPermission();

      if (permission !== "granted") {
        throw new Error("Please allow notifications in your browser settings.");
      }

      const registration = await navigator.serviceWorker.register("/sw.js");

      await navigator.serviceWorker.ready;

      function urlBase64ToUint8Array(base64String: string) {
        const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
        const base64 = (base64String + padding)
          .replace(/-/g, "+")
          .replace(/_/g, "/");

        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);

        for (let i = 0; i < rawData.length; ++i) {
          outputArray[i] = rawData.charCodeAt(i);
        }

        return outputArray;
      }

      let subscription = await registration.pushManager.getSubscription();

      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey),
        });
      }

      const response = await fetch("/api/notifications/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionData.session.access_token}`,
        },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not save subscription.");
      }

      setStatus("Notifications enabled successfully!");
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
      <h3 className="mb-2 text-lg font-semibold text-white">
        Trip Push Notifications
      </h3>

      <p className="mb-4 text-sm text-slate-300">
        Enable browser notifications to receive travel reminders.
      </p>

      <button
        onClick={enableNotifications}
        disabled={loading}
        className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Enabling..." : "Enable Push Notifications"}
      </button>

      {status && (
        <p className="mt-3 text-sm text-slate-300">
          {status}
        </p>
      )}
    </div>
  );
}
