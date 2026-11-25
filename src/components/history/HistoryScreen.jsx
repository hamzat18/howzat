import { useState } from "react";

import useMatches from "../../hooks/useMatches";
import HistoryList from "./HistoryList";
import MatchDetail from "./MatchDetail";

export default function HistoryScreen({ uid }) {
  const { matches, loading } = useMatches(uid);
  const [selected, setSelected] = useState(null);

  if (selected) {
    return (
      <MatchDetail
        uid={uid}
        match={selected}
        onBack={() => setSelected(null)}
      />
    );
  }

  return (
    <HistoryList matches={matches} loading={loading} onOpen={setSelected} />
  );
}
