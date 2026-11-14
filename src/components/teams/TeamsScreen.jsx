import { useEffect, useState } from "react";
import { Alert } from "react-native";

import { deleteTeam, subscribeToTeams } from "../../services/teamsService";
import TeamForm from "./TeamForm";
import TeamsList from "./TeamsList";

export default function TeamsScreen({ uid }) {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("list");
  const [editingTeam, setEditingTeam] = useState(null);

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

  const openNewTeam = () => {
    setEditingTeam(null);
    setView("form");
  };

  const openEditTeam = (team) => {
    setEditingTeam(team);
    setView("form");
  };

  const closeForm = () => {
    setEditingTeam(null);
    setView("list");
  };

  const handleDeleteTeam = async (team) => {
    try {
      await deleteTeam(uid, team.id);
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Could not delete the team. Please try again.");
    }
  };

  if (view === "form") {
    return <TeamForm uid={uid} team={editingTeam} onClose={closeForm} />;
  }

  return (
    <TeamsList
      teams={teams}
      loading={loading}
      onNewTeam={openNewTeam}
      onEdit={openEditTeam}
      onDelete={handleDeleteTeam}
    />
  );
}
