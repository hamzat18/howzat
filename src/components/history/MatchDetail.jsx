import { Feather } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { deleteMatch, loadEvents } from "../../services/matchesService";
import { dismissalText, formatOvers, replay } from "../../utils/scoring";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const getInitials = (name) => {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
};

const lastName = (name) => name.trim().split(/\s+/).pop();

const oversText = (balls) =>
  balls % 6 === 0 ? String(balls / 6) : formatOvers(balls);

const strikeRate = (runs, balls) =>
  balls > 0 ? ((runs / balls) * 100).toFixed(2) : "-";

export default function MatchDetail({ uid, match, onBack }) {
  const insets = useSafeAreaInsets();
  const [events, setEvents] = useState(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState(match.battingFirst);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    loadEvents(uid, match.id)
      .then(setEvents)
      .catch((err) => {
        console.log(err);
        setFailed(true);
      });
  }, [uid, match.id]);

  // Same engine as live scoring, so the scorecard always matches
  const state = useMemo(
    () => (events ? replay(match, events) : null),
    [match, events],
  );

  const teamOf = (slot) => (slot === "A" ? match.teamA : match.teamB);
  const allPlayers = [...match.teamA.players, ...match.teamB.players];
  const nameOf = (id) => allPlayers.find((p) => p.id === id)?.name ?? "";

  const date = match.createdAt?.toDate?.() ?? new Date();
  const dateText = `${String(date.getDate()).padStart(2, "0")} ${
    MONTHS[date.getMonth()]
  } ${date.getFullYear()}`;

  const result = match.result;
  const tie = result?.winner === "tie";

  const inningsFor = (slot) =>
    state?.innings.find((i) => i.battingSlot === slot) ?? null;
  const inn = inningsFor(tab);

  const bowlingSlot = tab === "A" ? "B" : "A";
  const didNotBat = inn
    ? teamOf(tab).players.filter((p) => !inn.battingOrder.includes(p.id))
    : [];
  const extrasTotal = inn
    ? inn.extras.wd + inn.extras.nb + inn.extras.b + inn.extras.lb
    : 0;

  // Close the sheet first, then show the alert after it has dismissed
  const handleDeletePress = () => {
    setMenuVisible(false);
    setTimeout(() => {
      Alert.alert(
        "Delete match?",
        "This match and its scorecard will be permanently removed.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: () => {
              deleteMatch(uid, match.id).catch(console.log);
              onBack();
            },
          },
        ],
      );
    }, 300);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable hitSlop={10} onPress={onBack}>
          <Feather name="chevron-left" size={24} color="#0F2A1D" />
        </Pressable>
        <Text style={styles.headerTitle}>Scorecard</Text>
        <Pressable hitSlop={10} onPress={() => setMenuVisible(true)}>
          <Feather name="more-vertical" size={20} color="#0F2A1D" />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={[styles.headline, tie && styles.headlineTie]}>
          {result?.text}
        </Text>
        <View style={styles.scoreLine}>
          <View style={styles.scoreLineLeft}>
            {(match.innings ?? []).map((i) => (
              <Text key={i.battingSlot} style={styles.scoreLineText}>
                {getInitials(teamOf(i.battingSlot).name)} {i.runs}/{i.wickets}{" "}
                <Text style={styles.scoreLineOvers}>
                  ({oversText(i.balls)})
                </Text>
              </Text>
            ))}
          </View>
          <Text style={styles.dateText}>{dateText}</Text>
        </View>

        <View style={styles.tabs}>
          {["A", "B"].map((slot) => (
            <Pressable
              key={slot}
              style={[styles.tab, tab === slot && styles.tabActive]}
              onPress={() => setTab(slot)}
            >
              <Text
                style={[styles.tabText, tab === slot && styles.tabTextActive]}
                numberOfLines={1}
              >
                {teamOf(slot).name}
              </Text>
            </Pressable>
          ))}
        </View>

        {failed ? (
          <Text style={styles.message}>Could not load the scorecard.</Text>
        ) : !state ? (
          <ActivityIndicator style={styles.loader} color="#0B6E3D" />
        ) : !inn ? (
          <Text style={styles.message}>No innings recorded for this team.</Text>
        ) : (
          <>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Batting</Text>
                <Text style={styles.cardTotal}>
                  {inn.runs}/{inn.wickets} · {oversText(inn.balls)} overs
                </Text>
              </View>

              <View style={styles.tableHead}>
                <Text style={[styles.th, styles.colName]}>
                  BATTER / DISMISSAL
                </Text>
                <Text style={[styles.th, styles.colNum]}>R</Text>
                <Text style={[styles.th, styles.colNum]}>B</Text>
                <Text style={[styles.th, styles.colNum]}>4s</Text>
                <Text style={[styles.th, styles.colNum]}>6s</Text>
                <Text style={[styles.th, styles.colWide]}>SR</Text>
              </View>

              {inn.battingOrder.map((id) => {
                const b = inn.batters[id];
                const notOut = !b.out;
                return (
                  <View key={id} style={styles.tableRow}>
                    <View style={styles.colName}>
                      <Text style={styles.batterName} numberOfLines={1}>
                        {nameOf(id)}
                      </Text>
                      <Text
                        style={[styles.dismissal, notOut && styles.notOut]}
                        numberOfLines={1}
                      >
                        {dismissalText(b.out, (pid) => lastName(nameOf(pid)))}
                      </Text>
                    </View>
                    <Text style={[styles.td, styles.colNum, styles.bold]}>
                      {b.runs}
                    </Text>
                    <Text style={[styles.td, styles.colNum]}>{b.balls}</Text>
                    <Text style={[styles.td, styles.colNum]}>{b.fours}</Text>
                    <Text style={[styles.td, styles.colNum]}>{b.sixes}</Text>
                    <Text style={[styles.td, styles.colWide]}>
                      {strikeRate(b.runs, b.balls)}
                    </Text>
                  </View>
                );
              })}

              <View style={styles.extrasRow}>
                <Text style={styles.extrasText}>
                  Extras (wd {inn.extras.wd}, lb {inn.extras.lb}, nb{" "}
                  {inn.extras.nb}, b {inn.extras.b})
                </Text>
                <Text style={styles.extrasTotal}>{extrasTotal}</Text>
              </View>

              {didNotBat.length > 0 && (
                <Text style={styles.didNotBat}>
                  Did not bat: {didNotBat.map((p) => p.name).join(", ")}
                </Text>
              )}
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>
                  {teamOf(bowlingSlot).name} bowling
                </Text>
              </View>

              <View style={styles.tableHead}>
                <Text style={[styles.th, styles.colName]}>BOWLER</Text>
                <Text style={[styles.th, styles.colNum]}>O</Text>
                <Text style={[styles.th, styles.colNum]}>M</Text>
                <Text style={[styles.th, styles.colNum]}>R</Text>
                <Text style={[styles.th, styles.colNum]}>W</Text>
                <Text style={[styles.th, styles.colWide]}>Econ</Text>
              </View>

              {inn.bowlingOrder.map((id) => {
                const b = inn.bowlers[id];
                return (
                  <View key={id} style={styles.tableRow}>
                    <Text
                      style={[styles.batterName, styles.colName]}
                      numberOfLines={1}
                    >
                      {nameOf(id)}
                    </Text>
                    <Text style={[styles.td, styles.colNum]}>
                      {oversText(b.balls)}
                    </Text>
                    <Text style={[styles.td, styles.colNum]}>{b.maidens}</Text>
                    <Text style={[styles.td, styles.colNum]}>{b.runs}</Text>
                    <Text style={[styles.td, styles.colNum, styles.bold]}>
                      {b.wickets}
                    </Text>
                    <Text style={[styles.td, styles.colWide]}>
                      {b.balls > 0 ? (b.runs / (b.balls / 6)).toFixed(2) : "-"}
                    </Text>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <View style={styles.overlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setMenuVisible(false)}
          />
          <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.handle} />
            <Pressable style={styles.option} onPress={handleDeletePress}>
              <View style={styles.optionIcon}>
                <Feather name="trash-2" size={18} color="#C0392B" />
              </View>
              <Text style={styles.optionText}>Delete match</Text>
            </Pressable>
            <Pressable
              style={styles.cancelButton}
              onPress={() => setMenuVisible(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
    marginBottom: 16,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: "800",
    color: "#0F2A1D",
  },
  headline: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0B6E3D",
  },
  headlineTie: {
    color: "#0F2A1D",
  },
  scoreLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
    marginBottom: 16,
  },
  scoreLineLeft: {
    flexDirection: "row",
    gap: 16,
  },
  scoreLineText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0F2A1D",
  },
  scoreLineOvers: {
    fontSize: 11,
    fontWeight: "500",
    color: "#6B7A70",
  },
  dateText: {
    fontSize: 12,
    color: "#6B7A70",
  },
  tabs: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#DDE3DC",
    marginBottom: 12,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
    marginBottom: -1,
  },
  tabActive: {
    borderBottomColor: "#0B6E3D",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7A70",
  },
  tabTextActive: {
    color: "#0B6E3D",
    fontWeight: "700",
  },
  loader: {
    marginTop: 40,
  },
  message: {
    fontSize: 14,
    color: "#6B7A70",
    textAlign: "center",
    marginTop: 40,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F2A1D",
  },
  cardTotal: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0B6E3D",
  },
  tableHead: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
    borderTopWidth: 1,
    borderTopColor: "#EEF1EC",
  },
  th: {
    fontSize: 10,
    fontWeight: "600",
    color: "#6B7A70",
  },
  td: {
    fontSize: 13,
    color: "#0F2A1D",
  },
  bold: {
    fontWeight: "700",
  },
  colName: {
    flex: 1,
  },
  colNum: {
    width: 30,
    textAlign: "right",
  },
  colWide: {
    width: 52,
    textAlign: "right",
  },
  batterName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F2A1D",
  },
  dismissal: {
    fontSize: 11,
    color: "#6B7A70",
    marginTop: 1,
  },
  notOut: {
    color: "#0B6E3D",
    fontWeight: "600",
  },
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15, 42, 29, 0.4)",
  },
  sheet: {
    backgroundColor: "#F4F6F1",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D3DAD2",
    marginBottom: 16,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  optionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#FBE6E3",
    alignItems: "center",
    justifyContent: "center",
  },
  optionText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#C0392B",
  },
  cancelButton: {
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#6B7A70",
  },
  extrasRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#EEF1EC",
    paddingTop: 10,
    marginTop: 2,
  },
  extrasText: {
    flex: 1,
    fontSize: 12,
    color: "#3F5246",
  },
  extrasTotal: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F2A1D",
  },
  didNotBat: {
    fontSize: 11,
    color: "#6B7A70",
    marginTop: 8,
  },
});
