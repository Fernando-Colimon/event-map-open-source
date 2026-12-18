export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8010";

/**
 * Single place that talks to the backend.
 * - adds the JWT from localStorage when present
 * - sends JSON when a body is given
 * - throws Error(<server text> || fallbackMessage) on non-2xx
 */
async function request(path, { method = "GET", body, fallbackMessage } = {}) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || fallbackMessage || "Request failed");
  }

  // DELETE endpoints may return an empty body
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

// ---------- Auth ----------
export const registerUser = (userData) =>
  request("/auth/register", {
    method: "POST",
    body: userData,
    fallbackMessage: "Failed to register user",
  });

export const loginUser = (userData) =>
  request("/auth/login", {
    method: "POST",
    body: userData,
    fallbackMessage: "Failed to log in",
  });

// ---------- Events ----------
export const getEvents = () =>
  request("/events/", { fallbackMessage: "Failed to fetch events" });

export const createEvent = (eventData) =>
  request("/events/", {
    method: "POST",
    body: eventData,
    fallbackMessage: "Failed to create event",
  });

export const deleteEvent = (eventId) =>
  request(`/events/${eventId}`, {
    method: "DELETE",
    fallbackMessage: "Failed to delete event",
  });

export const getUserEvents = (userId) =>
  request(`/events/?creator_user_id=${userId}`, {
    fallbackMessage: "Failed to fetch user events",
  });

export const inviteFriendToEvent = (eventId, friendId) =>
  request(`/events/${eventId}/invite/${friendId}`, {
    method: "POST",
    fallbackMessage: "Failed to invite friend",
  });

// ---------- Users ----------
export const getUsers = () =>
  request("/users/", { fallbackMessage: "Failed to fetch users" });

export const getUser = (userId) =>
  request(`/users/${userId}`, { fallbackMessage: "Failed to fetch user" });

export const getFriends = (userId) =>
  request(`/users/${userId}/friends`, {
    fallbackMessage: "Failed to fetch friends",
  });

// ---------- Friends ----------
export const addFriend = (friendEmail) =>
  request("/friends/add", {
    method: "POST",
    body: { email: friendEmail },
    fallbackMessage: "Failed to add friend",
  });

export const getPendingFriendRequests = () =>
  request("/friends/requests", {
    fallbackMessage: "Failed to fetch friend requests",
  });

export const acceptFriendRequest = (requestId) =>
  request(`/friends/requests/${requestId}/accept`, {
    method: "POST",
    fallbackMessage: "Failed to accept friend request",
  });

export const declineFriendRequest = (requestId) =>
  request(`/friends/requests/${requestId}/decline`, {
    method: "POST",
    fallbackMessage: "Failed to decline friend request",
  });

export const removeFriend = (friendId) =>
  request(`/friends/${friendId}`, {
    method: "DELETE",
    fallbackMessage: "Failed to remove friend",
  });

// ---------- Event invites ----------
export const getInvites = () =>
  request("/invites/", { fallbackMessage: "Failed to fetch event invites" });

export const acceptEventInvite = (inviteId) =>
  request(`/invites/${inviteId}/accept`, {
    method: "POST",
    fallbackMessage: "Failed to accept invite",
  });

export const declineEventInvite = (inviteId) =>
  request(`/invites/${inviteId}/decline`, {
    method: "POST",
    fallbackMessage: "Failed to decline invite",
  });
