"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getInvites, acceptEventInvite, declineEventInvite } from "@/lib/api";

export default function InvitesPage() {
  useAuth();
  const router = useRouter();
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    loadInvites();
  }, [router]);

  async function loadInvites() {
    setLoading(true);
    setError("");
    try {
      setInvites(await getInvites());
    } catch {
      setError("Failed to load invites.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAccept(inviteId) {
    try {
      await acceptEventInvite(inviteId);
      setSuccessMessage("Invite accepted. You can now see the event.");
      setInvites(invites.filter((invite) => invite.id !== inviteId));
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err.message || "Failed to accept invite.");
    }
  }

  async function handleDecline(inviteId) {
    try {
      await declineEventInvite(inviteId);
      setSuccessMessage("Invite declined.");
      setInvites(invites.filter((invite) => invite.id !== inviteId));
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err.message || "Failed to decline invite.");
    }
  }

  return (
    <main className="page">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-7 inline-flex rounded-full bg-white p-1 shadow-card">
          <Link href="/friends" className="rounded-full px-4 py-2.5 text-sm font-semibold text-ink-600 transition hover:text-ink-900">Friends</Link>
          <span aria-current="page" className="rounded-full bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white">Invites</span>
        </div>

        <div className="mb-7">
          <h1 className="headline text-4xl font-extrabold text-ink-900 sm:text-5xl">Plans waiting on you</h1>
          <p className="mt-2 text-ink-500">Accept the ones that sound good. Pass on the rest.</p>
        </div>

        {successMessage && <p className="mb-4 rounded-xl border border-cobalt-200 bg-cobalt-50 p-3 text-sm text-cobalt-700">{successMessage}</p>}
        {error && <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {loading && <p className="text-sm text-ink-500">Loading invites...</p>}

        {!loading && invites.length === 0 && <div className="rounded-3xl bg-white p-9 text-center text-ink-500">No event invites right now.</div>}

        {!loading && invites.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {invites.map((invite) => (
              <article key={invite.id} className="card-lift rounded-3xl bg-white p-6 shadow-card">
                <h2 className="text-xl font-bold text-ink-900">{invite.event_title}</h2>
                <p className="mt-2 text-sm text-ink-500">Invited by {invite.creator_name}</p>
                <div className="mt-6 flex gap-2">
                  <button onClick={() => handleAccept(invite.id)} className="flex-1 rounded-full bg-cobalt-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-cobalt-800">Accept</button>
                  <button onClick={() => handleDecline(invite.id)} className="flex-1 rounded-full border border-ink-300 bg-white px-4 py-2.5 text-sm font-bold text-ink-700 hover:bg-ink-100">Decline</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
