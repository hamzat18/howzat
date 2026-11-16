import { useState } from "react";
import { Alert } from "react-native";

import useTeams from "../../hooks/useTeams";
import { deleteTeam } from "../../services/teamsService";
import TeamForm from "./TeamForm";
import TeamsList from "./TeamsList";

export default function TeamsScreen({ uid }) {
  const { teams, loading } = useTeams(uid);
  const [view, setView] = useState("list");
  const [editingTeam, setEditingTeam] = useState(null);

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
