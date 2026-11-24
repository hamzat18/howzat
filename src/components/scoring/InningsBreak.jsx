import { Feather, Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { formatOvers } from "../../utils/scoring";

const getInitials = (name) => {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
};

export function InningsBreakModal({
  teamName,
  runs,
  wickets,
  balls,
  chasingName,
  target,
  overs,
  onStart,
  onBack,
}) {
  const rrr = (target / overs).toFixed(2);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onBack}>
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <View style={styles.iconWrap}>
            <Feather name="check" size={22} color="#0B6E3D" />
          </View>
          <Text style={styles.title}>Innings done</Text>
          <Text style={styles.line}>
            {teamName} {runs}/{wickets} ({formatOvers(balls)} overs)
          </Text>

          <View style={styles.targetBox}>
            <Text style={styles.targetLabel}>TARGET</Text>
            <Text style={styles.targetValue}>{target}</Text>
            <Text style={styles.targetSub}>
              {chasingName} need {target} from {overs} overs
            </Text>
            <Text style={styles.rrrText}>Required run rate {rrr}</Text>
          </View>

          <Pressable style={styles.primary} onPress={onStart}>
            <Feather name="play" size={18} color="#FFFFFF" />
            <Text style={styles.primaryText}>Start next innings</Text>
          </Pressable>
          <Pressable hitSlop={10} onPress={onBack}>
            <Text style={styles.link}>Go back</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// winnerName: null for a tie
// lines: [{ name, color, runs, wickets, balls }]
// topScorer: { name, runs, balls } | null
// bestBowler: { name, wickets, runs, balls } | null
export function ResultModal({
  result,
  winnerName,
  lines,
  topScorer,
  bestBowler,
  onDone,
  onUndo,
}) {
  const headline = winnerName ? `${winnerName} won` : "Match tied";
  const margin = winnerName
    ? result.text.replace(`${winnerName} won `, "")
    : null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onDone}>
      <View style={styles.resultOverlay}>
        <Pressable style={styles.backButton} hitSlop={10} onPress={onUndo}>
          <Feather name="arrow-left" size={24} color="#0F2A1D" />
        </Pressable>
        <View style={styles.resultCard}>
          <View style={styles.trophyWrap}>
            <Ionicons name="trophy-outline" size={35} color="#B8860B" />
          </View>
          <Text style={styles.kicker}>MATCH COMPLETE</Text>
          <Text style={styles.headline}>{headline}</Text>
          {margin ? <Text style={styles.margin}>{margin}</Text> : null}

          <View style={styles.scoresCard}>
            {lines.map((l, i) => (
              <View key={i} style={styles.scoreRow}>
                <View style={[styles.avatar, { backgroundColor: l.color }]}>
                  <Text style={styles.avatarText}>{getInitials(l.name)}</Text>
                </View>
                <Text style={styles.scoreName} numberOfLines={1}>
                  {l.name}
                </Text>
                <View style={styles.scoreRight}>
                  <Text style={styles.scoreValue}>
                    {l.runs}/{l.wickets}
                  </Text>
                  <Text style={styles.scoreOvers}>
                    ({formatOvers(l.balls)} overs)
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>TOP SCORER</Text>
              <Text style={styles.statName} numberOfLines={1}>
                {topScorer?.name ?? "-"}
              </Text>
              <Text style={styles.statValue}>
                {topScorer ? topScorer.runs : "-"}
                {topScorer ? (
                  <Text style={styles.statSub}> ({topScorer.balls} balls)</Text>
                ) : null}
              </Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>BEST BOWLER</Text>
              <Text style={styles.statName} numberOfLines={1}>
                {bestBowler?.name ?? "-"}
              </Text>
              <Text style={styles.statValue}>
                {bestBowler ? `${bestBowler.wickets}/${bestBowler.runs}` : "-"}
                {bestBowler ? (
                  <Text style={styles.statSub}>
                    {" "}
                    ({formatOvers(bestBowler.balls)} overs)
                  </Text>
                ) : null}
              </Text>
            </View>
          </View>

          <Pressable style={styles.primary} onPress={onDone}>
            <Feather name="home" size={18} color="#FFFFFF" />
            <Text style={styles.primaryText}>Back Home</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    backgroundColor: "rgba(15, 42, 29, 0.5)",
  },
  modalCard: {
    backgroundColor: "#F4F6F1",
    borderRadius: 24,
    padding: 22,
    alignItems: "stretch",
    gap: 14,
  },
  resultOverlay: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: "#F4F6F1",
  },
  backButton: {
    position: "absolute",
    top: 95,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E1EEE4",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  resultCard: {
    backgroundColor: "#F4F6F1",
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: "stretch",
    gap: 20,
  },
  iconWrap: {
    alignSelf: "center",
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E1EEE4",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F2A1D",
    textAlign: "center",
  },
  line: {
    fontSize: 13,
    color: "#6B7A70",
    textAlign: "center",
    marginTop: -6,
  },
  targetBox: {
    alignItems: "center",
    backgroundColor: "#E1EEE4",
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  targetLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: "#3F5246",
  },
  targetValue: {
    fontSize: 44,
    fontWeight: "800",
    color: "#0B6E3D",
  },
  targetSub: {
    fontSize: 12,
    color: "#3F5246",
    textAlign: "center",
    marginTop: 2,
  },
  rrrText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F2A1D",
    marginTop: 6,
  },
  trophyWrap: {
    alignSelf: "center",
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FBF0CC",
    alignItems: "center",
    justifyContent: "center",
  },
  kicker: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#0B6E3D",
    textAlign: "center",
    marginBottom: -6,
  },
  headline: {
    fontSize: 30,
    fontWeight: "800",
    color: "#0F2A1D",
    textAlign: "center",
    marginBottom: -10,
  },
  margin: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0B6E3D",
    textAlign: "center",
  },
  scoresCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    gap: 18,
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  scoreName: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#0F2A1D",
  },
  scoreRight: {
    alignItems: "flex-end",
  },
  scoreValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F2A1D",
  },
  scoreOvers: {
    fontSize: 11,
    color: "#6B7A70",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
    color: "#6B7A70",
  },
  statName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F2A1D",
    marginTop: 6,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0B6E3D",
    marginTop: 2,
  },
  statSub: {
    fontSize: 11,
    fontWeight: "500",
    color: "#6B7A70",
  },
  primary: {
    height: 56,
    backgroundColor: "#0B6E3D",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  link: {
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7A70",
  },
});
