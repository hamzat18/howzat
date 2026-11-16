import { useEffect, useState } from "react";

import { subscribeToTeams } from "../services/teamsService";

export default function useTeams(uid) {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToTeams(
      uid,
      (data) => {
        setTeams(data);
        setLoading(false);
      },
      (error) => {
        console.log(error);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [uid]);

  return { teams, loading };
}
