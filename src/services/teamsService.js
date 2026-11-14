import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

export const MAX_PLAYERS = 11;

const TEAM_COLORS = [
  "#0B6E3D",
  "#2260A8",
  "#9A5B2E",
  "#7B4FA0",
  "#B23A48",
  "#1B8A8F",
  "#C77D0A",
  "#4B5D67",
];

const pickRandomColor = () =>
  TEAM_COLORS[Math.floor(Math.random() * TEAM_COLORS.length)];

const teamsRef = (uid) => collection(db, "users", uid, "teams");
const teamDoc = (uid, teamId) => doc(db, "users", uid, "teams", teamId);

// Create (color is picked once here and then stays the same)
export const createTeam = (uid, { name, players, captainId }) =>
  addDoc(teamsRef(uid), {
    name,
    color: pickRandomColor(),
    players,
    captainId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

// Read (live): returns an unsubscribe function
export const subscribeToTeams = (uid, onChange, onError) => {
  const q = query(teamsRef(uid), orderBy("updatedAt", "desc"));
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
};

// Update
export const updateTeam = (uid, teamId, { name, players, captainId }) =>
  updateDoc(teamDoc(uid, teamId), {
    name,
    players,
    captainId,
    updatedAt: serverTimestamp(),
  });

// Delete
export const deleteTeam = (uid, teamId) => deleteDoc(teamDoc(uid, teamId));
