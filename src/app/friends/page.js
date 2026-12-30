"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import {
  getFriends,
  getPendingFriendRequests,
  acceptFriendRequest,
  declineFriendRequest,
  getUser,
  getUserEvents,
  inviteFriendToEvent,
  removeFriend,
} from "@/lib/api";
import FriendOval from "@/components/FriendOval";
import { MoreVertical, UserPlus } from "lucide-react";

export default function Friends() {
  useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("friends");
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loadingFriends, setLoadingFriends] = useState(true);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [requestSenderMap, setRequestSenderMap] = useState({});
  const [openMenuId, setOpenMenuId] = useState(null);
  const [inviteOnlyEvents, setInviteOnlyEvents] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    loadData();
  }, [router]);

  async function loadData() {
    const currentUserId = localStorage.getItem("currentUserId");
    if (!currentUserId) return;

    setLoadingFriends(true);
    try {
      const friendsData = await getFriends(currentUserId);
      setFriends(friendsData);
      const myEvents = await getUserEvents(currentUserId);
      setInviteOnlyEvents(myEvents.filter((event) => event.visibility === "invite_only"));
    } catch {
      setError("Failed to fetch friends.");
    } finally {
      setLoadingFriends(false);
    }

    setLoadingRequests(true);
    try {
      const requestsData = await getPendingFriendRequests();
      setRequests(requestsData);
      const senderMap = {};
      for (const req of requestsData) {
        try {
          senderMap[req.id] = await getUser(req.sender_id);
        } catch {
          console.error("Failed to fetch sender details");
        }
      }
      setRequestSenderMap(senderMap);
    } catch {
      // No pending requests or request fetch failed.
    } finally {
      setLoadingRequests(false);
    }
  }

  async function handleAccept(requestId) {
    try {
      await acceptFriendRequest(requestId);
      setSuccessMessage("Friend request accepted.");
      setRequests(requests.filter((r) => r.id !== requestId));
      loadData();
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDecline(requestId) {
    try {
      await declineFriendRequest(requestId);
      setSuccessMessage("Friend request declined.");
      setRequests(requests.filter((r) => r.id !== requestId));
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleInvite(friendId, eventId) {
    try {
      await inviteFriendToEvent(eventId, friendId);
      setSuccessMessage("Friend invited.");
      setOpenMenuId(null);
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemoveFriend(friendId) {
    try {
      await removeFriend(friendId);
      setFriends(friends.filter((friend) => friend.id !== friendId));
      setSuccessMessage("Friend removed.");
      setOpenMenuId(null);
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex self-start rounded-full bg-white p-1 shadow-card">
            <button onClick={() => setActiveTab("friends")} className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${activeTab === "friends" ? "bg-ink-900 text-white" : "text-ink-600 hover:text-ink-900"}`}>Friends</button>
            <button onClick={() => setActiveTab("requests")} className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${activeTab === "requests" ? "bg-ink-900 text-white" : "text-ink-600 hover:text-ink-900"}`}>
              Requests {requests.length > 0 && `(${requests.length})`}
            </button>
            <Link href="/invites" className="rounded-full px-4 py-2.5 text-sm font-semibold text-ink-600 transition hover:text-ink-900">Invites</Link>
          </div>

          <Link href="/add-friend" className="inline-flex items-center justify-center gap-2 rounded-full bg-ink-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-ink-700">
            <UserPlus size={16} />
            Add friend
          </Link>
        </div>

        {successMessage && <div className="mb-4 rounded-xl border border-cobalt-200 bg-cobalt-50 p-3 text-sm text-cobalt-700">{successMessage}</div>}
        {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        {activeTab === "friends" && (
          <section>
            <div className="mb-6">
              <h1 className="headline text-4xl font-extrabold text-ink-900 sm:text-5xl">Your people</h1>
              <p className="mt-2 text-ink-500">Keep the people you make plans with close.</p>
            </div>

            {loadingFriends && <p className="text-ink-500">Loading friends...</p>}
            {!loadingFriends && friends.length === 0 && <div className="rounded-3xl bg-white p-9 text-center text-ink-500">No friends yet. Add someone and start making plans.</div>}

            {!loadingFriends && friends.length > 0 && (
              <div className="grid gap-4 md:grid-cols-2">
                {friends.map((friend) => (
                  <article key={friend.id} className="card-lift relative rounded-3xl bg-white p-5 shadow-card">
                    <div className="flex items-center gap-4">
                      <FriendOval id={friend.id} name={friend.name} className="h-16 w-13 text-xl" />
                      <div className="min-w-0">
                        <h2 className="truncate font-bold text-ink-900">{friend.name}</h2>
                      </div>
                    </div>

                    <div className="absolute right-4 top-4">
                      <button aria-label={`Options for ${friend.name}`} onClick={() => setOpenMenuId(openMenuId === friend.id ? null : friend.id)} className="rounded-lg p-2 text-ink-400 transition hover:bg-ink-100 hover:text-ink-800">
                        <MoreVertical size={18} />
                      </button>

                      {openMenuId === friend.id && (
                        <div className="absolute right-0 z-20 mt-1 w-64 rounded-xl border border-ink-200 bg-white p-2 shadow-xl">
                          <p className="px-3 py-2 text-sm font-semibold text-ink-500">Invite to event</p>
                          {inviteOnlyEvents.length === 0 ? (
                            <p className="px-3 py-2 text-sm text-ink-500">No invite-only events</p>
                          ) : (
                            inviteOnlyEvents.map((event) => (
                              <button key={event.id} onClick={() => handleInvite(friend.id, event.id)} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-ink-700 transition hover:bg-ink-100">
                                {event.title}
                              </button>
                            ))
                          )}
                          <div className="my-1 border-t border-ink-200" />
                          <button onClick={() => handleRemoveFriend(friend.id)} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 transition hover:bg-red-50">Remove friend</button>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "requests" && (
          <section>
            <div className="mb-6">
              <h1 className="headline text-4xl font-extrabold text-ink-900 sm:text-5xl">Friend requests</h1>
            </div>

            {loadingRequests && <p className="text-ink-500">Loading requests...</p>}
            {!loadingRequests && requests.length === 0 && <div className="rounded-3xl bg-white p-9 text-center text-ink-500">No pending friend requests.</div>}

            {!loadingRequests && requests.length > 0 && (
              <div className="grid gap-4">
                {requests.map((request) => {
                  const sender = requestSenderMap[request.id];
                  return (
                    <article key={request.id} className="rounded-3xl bg-white p-5 shadow-card sm:flex sm:items-center sm:justify-between">
                      <div>
                        <h2 className="font-bold text-ink-900">{sender?.name || "Someone"} wants to connect</h2>
                        <p className="mt-1 text-sm text-ink-500">Sent {new Date(request.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="mt-4 flex gap-2 sm:mt-0">
                        <button onClick={() => handleAccept(request.id)} className="rounded-full bg-cobalt-700 px-4 py-2 text-sm font-bold text-white hover:bg-cobalt-800">Accept</button>
                        <button onClick={() => handleDecline(request.id)} className="rounded-full border border-ink-300 bg-white px-4 py-2 text-sm font-bold text-ink-700 hover:bg-ink-100">Decline</button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
