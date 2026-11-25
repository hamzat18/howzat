import { useEffect, useState } from "react";

import { subscribeToMatches } from "../services/matchesService";

export default function useMatches(uid) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToMatches(
      uid,
      (data) => {
        // Only finished matches; unfinished ones stay hidden
        setMatches(data.filter((m) => m.status === "completed"));
        setLoading(false);
      },
      (error) => {
        console.log(error);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [uid]);

  return { matches, loading };
}
