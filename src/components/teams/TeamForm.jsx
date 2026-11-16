import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  createTeam,
  MAX_PLAYERS,
  updateTeam,
} from "../../services/teamsService";
import PlayerRow from "./PlayerRow";

export default function TeamForm({ uid, team, onClose }) {
  const isEditing = !!team;
  const [teamName, setTeamName] = useState(team?.name ?? "");
  const [nameFocused, setNameFocused] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [players, setPlayers] = useState(team?.players ?? []);
  const [captainId, setCaptainId] = useState(team?.captainId ?? null);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const atLimit = players.length >= MAX_PLAYERS && !editingId;

  const handleAddOrUpdatePlayer = () => {
    const name = playerName.trim();
    if (!name) return;

    if (editingId) {
      setPlayers(players.map((p) => (p.id === editingId ? { ...p, name } : p)));
      setEditingId(null);
    } else {
      if (players.length >= MAX_PLAYERS) return;
      const id = `p_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      setPlayers([...players, { id, name }]);
    }
    setPlayerName("");
    setError("");
  };

  const handleEditPlayer = (player) => {
    setEditingId(player.id);
    setPlayerName(player.name);
  };

  const handleDeletePlayer = (id) => {
    setPlayers(players.filter((p) => p.id !== id));
    if (captainId === id) setCaptainId(null);
    if (editingId === id) {
      setEditingId(null);
      setPlayerName("");
    }
  };

  const handleToggleCaptain = (id) => {
    setCaptainId(captainId === id ? null : id);
  };

  const handleSave = async () => {
    setError("");
    if (!teamName.trim()) {
      setError("Please enter a team name.");
      return;
    }
    if (players.length === 0) {
      setError("Add at least one player.");
      return;
    }
    setSaving(true);
    try {
      const data = { name: teamName.trim(), players, captainId };
      if (isEditing) {
        await updateTeam(uid, team.id, data);
      } else {
        await createTeam(uid, data);
      }
      onClose();
    } catch (err) {
      console.log(err);
      setError("Could not save the team. Please try again.");
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable hitSlop={10} onPress={onClose}>
          <Feather name="chevron-left" size={24} color="#0F2A1D" />
        </Pressable>
        <Text style={styles.title}>
          {isEditing ? "Edit team" : "Create team"}
        </Text>
      </View>

      <ScrollView
        style={styles.flex}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.label}>Team name</Text>
        <TextInput
          style={[styles.input, nameFocused && styles.inputFocused]}
          placeholder="e.g. Royal Challengers"
          placeholderTextColor="#7A857D"
          value={teamName}
          onChangeText={setTeamName}
          onFocus={() => setNameFocused(true)}
          onBlur={() => setNameFocused(false)}
          autoCapitalize="words"
        />

        <Text style={[styles.label, styles.labelSpaced]}>Build your squad</Text>
        <View style={styles.addRow}>
          <TextInput
            style={[styles.input, styles.addInput]}
            placeholder="Enter player name"
            placeholderTextColor="#7A857D"
            value={playerName}
            onChangeText={setPlayerName}
            onSubmitEditing={handleAddOrUpdatePlayer}
            autoCapitalize="words"
            editable={!atLimit}
          />
          <Pressable
            style={[styles.addButton, atLimit && styles.addButtonDisabled]}
            onPress={handleAddOrUpdatePlayer}
            disabled={atLimit}
          >
            <Feather
              name={editingId ? "check" : "plus"}
              size={16}
              color="#FFFFFF"
            />
            <Text style={styles.addButtonText}>
              {editingId ? "Update" : "Add"}
            </Text>
          </Pressable>
        </View>

        <View style={styles.playersHeader}>
          <Text style={styles.playersLabel}>Players · {players.length}</Text>
        </View>

        {players.length > 0 && (
          <View style={styles.playersCard}>
            {players.map((player, index) => (
              <PlayerRow
                key={player.id}
                player={player}
                isCaptain={captainId === player.id}
                isLast={index === players.length - 1}
                onToggleCaptain={() => handleToggleCaptain(player.id)}
                onEdit={() => handleEditPlayer(player)}
                onDelete={() => handleDeletePlayer(player.id)}
              />
            ))}
          </View>
        )}

        <Text style={styles.hint}>
          Add up to {MAX_PLAYERS} players. Tap a name to make them captain.
        </Text>
      </ScrollView>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Feather name="check" size={18} color="#FFFFFF" />
        <Text style={styles.saveButtonText}>
          {saving ? "Saving..." : "Save Team"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 24,
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F2A1D",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F2A1D",
    marginBottom: 8,
  },
  labelSpaced: {
    marginTop: 20,
  },
  input: {
    height: 48,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE3DC",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: "#0F2A1D",
  },
  inputFocused: {
    borderColor: "#0B6E3D",
    borderWidth: 2,
  },
  addRow: {
    flexDirection: "row",
    gap: 10,
  },
  addInput: {
    flex: 1,
  },
  addButton: {
    height: 48,
    paddingHorizontal: 20,
    backgroundColor: "#0B6E3D",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  addButtonDisabled: {
    opacity: 0.4,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  playersHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 24,
    marginBottom: 10,
  },
  playersLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F2A1D",
  },
  playersCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  hint: {
    fontSize: 12,
    color: "#6B7A70",
    marginTop: 12,
    marginBottom: 16,
  },
  errorText: {
    color: "#C0392B",
    fontSize: 13,
    marginBottom: 8,
    marginLeft: 8,
  },
  saveButton: {
    height: 48,
    backgroundColor: "#0B6E3D",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 16,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
