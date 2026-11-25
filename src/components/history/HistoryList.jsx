import { Feather } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { formatLabel, formatOvers } from "../../utils/scoring";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const toDate = (match) => match.createdAt?.toDate?.() ?? new Date();

const formatDate = (date) =>
  `${String(date.getDate()).padStart(2, "0")} ${MONTHS[date.getMonth()].slice(0, 3)} ${date.getFullYear()}`;

// 120 balls -> "20", 118 balls -> "19.4"
const oversText = (balls) =>
  balls % 6 === 0 ? String(balls / 6) : formatOvers(balls);

const groupByMonth = (matches) => {
  const sections = [];
  for (const match of matches) {
    const date = toDate(match);
    const title = `${MONTHS[date.getMonth()].toUpperCase()} ${date.getFullYear()}`;
    let section = sections[sections.length - 1];
    if (!section || section.title !== title) {
      section = { title, data: [] };
      sections.push(section);
    }
    section.data.push(match);
  }
  return sections;
};

function MatchCard({ match, onPress }) {
  const rows = (match.innings ?? []).map((inn) => ({
    slot: inn.battingSlot,
    name: inn.battingSlot === "A" ? match.teamA.name : match.teamB.name,
    score: `${inn.runs}/${inn.wickets} (${oversText(inn.balls)})`,
  }));
  const tie = match.result?.winner === "tie";

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.cardTop}>
        <Text style={styles.cardMeta}>
          {formatDate(toDate(match))} · {formatLabel(match.overs)}
        </Text>
        <Feather name="chevron-right" size={16} color="#6B7A70" />
      </View>

      {rows.map((row) => {
        const winner = match.result?.winner === row.slot;
        return (
          <View key={row.slot} style={styles.teamRow}>
            <Text
              style={[styles.teamName, winner && styles.bold]}
              numberOfLines={1}
            >
              {row.name}
            </Text>
            <Text style={[styles.teamScore, winner && styles.bold]}>
              {row.score}
            </Text>
          </View>
        );
      })}

      <View style={styles.resultRow}>
        <Feather
          name={tie ? "minus-circle" : "check-circle"}
          size={14}
          color={tie ? "#6B7A70" : "#0B6E3D"}
        />
        <Text style={[styles.resultText, tie && styles.resultTie]}>
          {match.result?.text}
        </Text>
      </View>
    </Pressable>
  );
}

export default function HistoryList({ matches, loading, onOpen }) {
  const sections = groupByMonth(matches);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Match history</Text>

      {loading ? (
        <ActivityIndicator style={styles.loader} color="#0B6E3D" />
      ) : matches.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No matches yet</Text>
          <Text style={styles.emptyText}>
            Finished matches will show up here.
          </Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionRow}>
              <Text style={styles.sectionLabel}>{section.title}</Text>
              <Text style={styles.sectionCount}>
                {section.data.length}{" "}
                {section.data.length === 1 ? "match" : "matches"}
              </Text>
            </View>
          )}
          renderItem={({ item }) => (
            <MatchCard match={item} onPress={() => onOpen(item)} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0F2A1D",
    marginTop: 24,
    marginBottom: 16,
  },
  loader: {
    marginTop: 40,
  },
  listContent: {
    paddingBottom: 16,
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
    color: "#6B7A70",
  },
  sectionCount: {
    fontSize: 12,
    color: "#6B7A70",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  cardMeta: {
    fontSize: 11,
    color: "#6B7A70",
  },
  teamRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    paddingVertical: 3,
  },
  teamName: {
    flex: 1,
    fontSize: 14,
    color: "#3F5246",
  },
  teamScore: {
    fontSize: 14,
    color: "#3F5246",
  },
  bold: {
    fontWeight: "800",
    color: "#0F2A1D",
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: "#EEF1EC",
    marginTop: 10,
    paddingTop: 10,
  },
  resultText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0B6E3D",
  },
  resultTie: {
    color: "#6B7A70",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 80,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F2A1D",
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 14,
    color: "#6B7A70",
  },
});
