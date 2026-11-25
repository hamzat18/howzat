import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

const matchDoc = (uid, matchId) => doc(db, "users", uid, "matches", matchId);
const eventsDoc = (uid, matchId) =>
  doc(db, "users", uid, "matches", matchId, "log", "events");

// Copy of the team as it is right now, so editing a team later
// doesn't change old matches
const snapshotTeam = (team) => ({
  id: team.id,
  name: team.name,
  color: team.color ?? null,
  captainId: team.captainId ?? null,
  players: team.players.map((p) => ({ id: p.id, name: p.name })),
});

// teamA / teamB are the two slots from match setup.
// tossWinner and battingFirst are slots: "A" | "B".
export const createMatch = async (
  uid,
  { teamA, teamB, overs, tossWinner, electedTo, battingFirst },
) => {
  const matchRef = doc(collection(db, "users", uid, "matches"));
  const data = {
    status: "in_progress",
    teamA: snapshotTeam(teamA),
    teamB: snapshotTeam(teamB),
    overs,
    tossWinner,
    electedTo,
    battingFirst,
    currentInnings: 1,
    innings: [],
    result: null,
  };

  const batch = writeBatch(db);
  batch.set(matchRef, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(eventsDoc(uid, matchRef.id), { events: [] });
  await batch.commit();

  return { id: matchRef.id, ...data };
};

// Deletes the match and its event log (Firestore doesn't cascade)
export const deleteMatch = (uid, matchId) => {
  const batch = writeBatch(db);
  batch.delete(eventsDoc(uid, matchId));
  batch.delete(matchDoc(uid, matchId));
  return batch.commit();
};

// Writes the whole event list (small, and the events doc is one array)
export const saveEvents = (uid, matchId, events) =>
  setDoc(eventsDoc(uid, matchId), { events });

// Small summary on the match doc (status, finished innings, result).
// The History list will read this instead of replaying events.
export const updateMatchSummary = (uid, matchId, summary) =>
  updateDoc(matchDoc(uid, matchId), {
    ...summary,
    updatedAt: serverTimestamp(),
  });

  // Live list of the user's matches, newest first (small docs only, no events)
export const subscribeToMatches = (uid, onChange, onError) => {
  const q = query(
    collection(db, "users", uid, "matches"),
    orderBy("createdAt", "desc"),
  );
  return onSnapshot(
    q,
    (snap) =>
      onChange(
        snap.docs.map((d) => ({
          id: d.id,
          // "estimate" avoids a null date while the server timestamp is pending
          ...d.data({ serverTimestamps: "estimate" }),
        })),
      ),
    onError,
  );
};

// Used by the detail page (step 2)
export const loadEvents = async (uid, matchId) => {
  const snap = await getDoc(eventsDoc(uid, matchId));
  return snap.exists() ? (snap.data().events ?? []) : [];
};