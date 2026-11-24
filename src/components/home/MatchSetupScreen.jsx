import { Feather } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import useTeams from "../../hooks/useTeams";
import HomeHeader from "./HomeHeader";
import TeamPicker from "./TeamPicker";
import { createMatch } from "../../services/matchesService";

const MIN_OVERS = 1;
const MAX_OVERS = 50;
const OVER_PRESETS = [5, 10, 20, 50];

const formatLabel = (overs) => {
  if (overs === 20) return "T20";
  if (overs === 50) return "ODI";
  return `${overs} overs`;
};

function Choice({ label, selected, onPress, style }) {
  return (
    <Pressable
      style={[styles.choice, selected && styles.choiceSelected, style]}
      onPress={onPress}
    >
      <Text
        style={[styles.choiceText, selected && styles.choiceTextSelected]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default function MatchSetupScreen({
  uid,
  onLogout,
  onGoToTeams,
  onStartMatch,
}) {
  const { teams, loading } = useTeams(uid);
  const [teamAId, setTeamAId] = useState(null);
  const [teamBId, setTeamBId] = useState(null);
  const [tossWinner, setTossWinner] = useState("A"); // "A" | "B"
  const [electedTo, setElectedTo] = useState("bat"); // "bat" | "bowl"
  const [overs, setOvers] = useState(20);
  const [error, setError] = useState(null); // { message, showLink }
  const [starting, setStarting] = useState(false);

  // Looked up from the live list, so a deleted team clears its slot automatically
  const teamA = teams.find((t) => t.id === teamAId) ?? null;
  const teamB = teams.find((t) => t.id === teamBId) ?? null;
  const ready = !!teamA && !!teamB;

  const countA = teamA?.players?.length ?? 0;
  const countB = teamB?.players?.length ?? 0;
  const mismatch = ready && countA !== countB;
  const canSetup = ready && !mismatch;

  // Clear any error when the team selection changes
  useEffect(() => {
    setError(null);
  }, [teamAId, teamBId]);

  const nameA = teamA?.name ?? "Team A";
  const nameB = teamB?.name ?? "Team B";
  const tossWinnerName = tossWinner === "A" ? nameA : nameB;

  // Toss winner bats if they elected to bat, otherwise the other team does
  const battingFirstSlot =
    electedTo === "bat" ? tossWinner : tossWinner === "A" ? "B" : "A";
  const battingFirstName = battingFirstSlot === "A" ? nameA : nameB;

  // Sizes are equal whenever setup is allowed, so either count works
  const sideSize = canSetup ? countA : null;

  const changeOvers = (value) => {
    setOvers(Math.min(MAX_OVERS, Math.max(MIN_OVERS, value)));
  };

  const handleStart = async () => {
    if (starting) return;
    if (teams.length < 2) {
      setError({
        message:
          "You need at least two teams to play. Create them in the Teams tab.",
        showLink: true,
      });
      return;
    }
    if (!ready) {
      setError({ message: "Select both teams to start the match." });
      return;
    }
    if (mismatch) return;
    for (const team of [teamA, teamB]) {
      if ((team.players?.length ?? 0) < 2) {
        setError({ message: `${team.name} needs at least 2 players.` });
        return;
      }
    }

    setError(null);
    setStarting(true);
    try {
      const match = await createMatch(uid, {
        teamA,
        teamB,
        overs,
        tossWinner,
        electedTo,
        battingFirst: battingFirstSlot,
      });
      onStartMatch(match);
    } catch (err) {
      console.log(err);
      setError({ message: "Could not start the match. Please try again." });
      setStarting(false);
    }
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    >
      <HomeHeader onLogout={onLogout} />

      <Text style={styles.sectionTitle}>New match</Text>
      <TeamPicker
        teams={teams}
        loading={loading}
        teamA={teamA}
        teamB={teamB}
        onSelectA={setTeamAId}
        onSelectB={setTeamBId}
        onGoToTeams={onGoToTeams}
      />

      {mismatch && (
        <View style={styles.warning}>
          <Feather name="alert-circle" size={16} color="#C0392B" />
          <Text style={styles.warningText}>
            Both teams need the same number of players. Change a team or edit a
            squad in the Teams tab.
          </Text>
        </View>
      )}

      {/* Dimmed and non-interactive until both teams are chosen and match in size */}
      <View
        style={!canSetup && styles.dimmed}
        pointerEvents={canSetup ? "auto" : "none"}
      >
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Who won the toss?</Text>
          {canSetup && (
            <Text style={styles.sectionHint}>{tossWinnerName} won</Text>
          )}
        </View>
        <View style={styles.row}>
          <Choice
            label={nameA}
            selected={tossWinner === "A"}
            onPress={() => setTossWinner("A")}
            style={styles.flex}
          />
          <Choice
            label={nameB}
            selected={tossWinner === "B"}
            onPress={() => setTossWinner("B")}
            style={styles.flex}
          />
        </View>

        <View style={[styles.row, styles.electedRow]}>
          <Text style={styles.electedLabel}>Elected to</Text>
          <Choice
            label="Bat"
            selected={electedTo === "bat"}
            onPress={() => setElectedTo("bat")}
            style={styles.flex}
          />
          <Choice
            label="Bowl"
            selected={electedTo === "bowl"}
            onPress={() => setElectedTo("bowl")}
            style={styles.flex}
          />
        </View>

        <View style={styles.oversHeader}>
          <Text style={styles.sectionTitle}>Overs per innings</Text>
          <View style={styles.stepper}>
            <Pressable
              hitSlop={8}
              onPress={() => changeOvers(overs - 1)}
              disabled={overs <= MIN_OVERS}
            >
              <Feather
                name="minus"
                size={18}
                color={overs <= MIN_OVERS ? "#B9C2BB" : "#0F2A1D"}
              />
            </Pressable>
            <Text style={styles.stepperValue}>{overs}</Text>
            <Pressable
              hitSlop={8}
              onPress={() => changeOvers(overs + 1)}
              disabled={overs >= MAX_OVERS}
            >
              <Feather
                name="plus"
                size={18}
                color={overs >= MAX_OVERS ? "#B9C2BB" : "#0F2A1D"}
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.row}>
          {OVER_PRESETS.map((value) => (
            <Choice
              key={value}
              label={String(value)}
              selected={overs === value}
              onPress={() => changeOvers(value)}
              style={styles.flex}
            />
          ))}
        </View>

        <View style={styles.summary}>
          <Feather name="check-circle" size={18} color="#0B6E3D" />
          <View style={styles.flex}>
            <Text style={styles.summaryTitle}>
              {formatLabel(overs)}
              {sideSize ? ` · ${sideSize} a side` : ""}
            </Text>
            <Text style={styles.summaryText}>
              {canSetup
                ? `${battingFirstName} bats first. All set.`
                : mismatch
                  ? "Teams must have the same number of players."
                  : "Select both teams to finish setup."}
            </Text>
          </View>
        </View>
      </View>

      {error && (
        <Text style={styles.errorText}>
          {error.message}
          {error.showLink && (
            <Text style={styles.errorLink} onPress={onGoToTeams}>
              {" "}
              Go to Teams
            </Text>
          )}
        </Text>
      )}

      <Pressable
        style={[
          styles.startButton,
          (mismatch || starting) && styles.startButtonDisabled,
        ]}
        onPress={handleStart}
        disabled={mismatch || starting}
      >
        <Feather name="play" size={18} color="#FFFFFF" />
        <Text style={styles.startButtonText}>
          {starting ? "Starting..." : "Start Match"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 24,
  },
  flex: {
    flex: 1,
  },
  dimmed: {
    opacity: 0.45,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F2A1D",
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 24,
  },
  sectionHint: {
    fontSize: 12,
    color: "#6B7A70",
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  choice: {
    height: 48,
    paddingHorizontal: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE3DC",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  choiceSelected: {
    backgroundColor: "#0B6E3D",
    borderColor: "#0B6E3D",
  },
  choiceText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F2A1D",
  },
  choiceTextSelected: {
    color: "#FFFFFF",
  },
  electedRow: {
    alignItems: "center",
    marginTop: 12,
  },
  electedLabel: {
    width: 76,
    fontSize: 13,
    color: "#6B7A70",
  },
  oversHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 24,
    marginBottom: 12,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: 140,
    height: 48,
    paddingHorizontal: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE3DC",
    borderRadius: 12,
  },
  stepperValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F2A1D",
  },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#E1EEE4",
    borderRadius: 12,
    padding: 14,
    marginTop: 20,
  },
  summaryTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F2A1D",
  },
  summaryText: {
    fontSize: 12,
    color: "#3F5246",
    marginTop: 2,
  },
  warning: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#FBE6E3",
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    color: "#C0392B",
  },
  errorText: {
    color: "#C0392B",
    fontSize: 13,
    marginTop: 16,
    marginLeft: 8,
  },
  errorLink: {
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  startButton: {
    height: 48,
    backgroundColor: "#0B6E3D",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 20,
  },
  startButtonDisabled: {
    opacity: 0.4,
  },
  startButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
