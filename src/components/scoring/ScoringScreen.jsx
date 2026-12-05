import { Feather } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  deleteMatch,
  saveEvents,
  updateMatchSummary,
} from "../../services/matchesService";
import {
  ballLabel,
  BALLS_PER_OVER,
  formatLabel,
  formatOvers,
  replay,
  undoLast,
  matchHighlights,
} from "../../utils/scoring";
import { InningsBreakModal, ResultModal } from "./InningsBreak";
import {
  ExtrasSheet,
  OpeningSheet,
  PlayerPickerSheet,
  WicketSheet,
} from "./ScoringSheets";

const perHundred = (runs, balls) =>
  balls > 0 ? ((runs / balls) * 100).toFixed(2) : "-";

const perOver = (runs, balls) =>
  balls > 0 ? (runs / (balls / BALLS_PER_OVER)).toFixed(2) : "-";

function BallDot({ ball }) {
  let bg = styles.dotNormal;
  let color = styles.dotNormalText;
  if (ball.wicket) {
    bg = styles.dotWicket;
    color = styles.dotWicketText;
  } else if (ball.extra) {
    bg = styles.dotExtra;
    color = styles.dotExtraText;
  } else if (ball.runs === 4) {
    bg = styles.dotFour;
    color = styles.dotFourText;
  } else if (ball.runs === 6) {
    bg = styles.dotSix;
    color = styles.dotSixText;
  }
  return (
    <View style={[styles.dot, bg]}>
      <Text style={[styles.dotText, color]}>{ballLabel(ball)}</Text>
    </View>
  );
}

function PadButton({ label, sub, style, textStyle, onPress, disabled }) {
  return (
    <Pressable
      style={[styles.padButton, style, disabled && styles.padDisabled]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={[styles.padText, textStyle]}>{label}</Text>
      {sub ? <Text style={[styles.padSub, textStyle]}>{sub}</Text> : null}
    </Pressable>
  );
}

export default function ScoringScreen({ uid, match, onExit }) {
  const [events, setEvents] = useState([]);
  const [extraType, setExtraType] = useState(null);
  const [wicketOpen, setWicketOpen] = useState(false);
  const [startingNext, setStartingNext] = useState(false);

  const state = useMemo(() => replay(match, events), [match, events]);
  const { phase, current: inn } = state;

  const teamOf = (slot) => (slot === "A" ? match.teamA : match.teamB);
  const allPlayers = [...match.teamA.players, ...match.teamB.players];
  const nameOf = (id) => allPlayers.find((p) => p.id === id)?.name ?? "";

  const overScroll = useRef(null);

  // Who bats in the innings that is running (or about to start)
  const inningsNo = state.innings.length + 1;
  const nextBattingSlot =
    inningsNo === 1
      ? match.battingFirst
      : match.battingFirst === "A"
        ? "B"
        : "A";
  const battingSlot = inn?.battingSlot ?? nextBattingSlot;
  const battingTeam = teamOf(battingSlot);
  const bowlingTeam = teamOf(battingSlot === "A" ? "B" : "A");

  const runs = inn?.runs ?? 0;
  const wickets = inn?.wickets ?? 0;
  const balls = inn?.balls ?? 0;
  const ballsLeft = state.maxBalls - balls;
  const canScore = phase === "playing";

  const secondBattingSlot = match.battingFirst === "A" ? "B" : "A";
  // Only the final result hides the live scoring UI
  const live = phase !== "completed";

  // Chase info (2nd innings)
  const target = state.target;
  const need = target != null ? Math.max(0, target - runs) : 0;
  const rrr =
    ballsLeft > 0 ? (need / (ballsLeft / BALLS_PER_OVER)).toFixed(2) : "-";

  // Summary on the match doc, written when the status or a finished innings changes
  const status =
    phase === "completed"
      ? "completed"
      : phase === "inningsBreak"
        ? "innings_break"
        : "in_progress";
  const summaryKey = JSON.stringify({
    status,
    currentInnings: state.innings.length || 1,
    innings: state.innings
      .filter((i) => i.done)
      .map((i) => ({
        battingSlot: i.battingSlot,
        runs: i.runs,
        wickets: i.wickets,
        balls: i.balls,
      })),
    result: state.result,
  });
  useEffect(() => {
    updateMatchSummary(uid, match.id, JSON.parse(summaryKey)).catch(
      console.log,
    );
  }, [summaryKey]);

  // Every change goes through commit: update the screen, then save
  const commit = (next) => {
    setEvents(next);
    saveEvents(uid, match.id, next).catch(console.log);
  };

  const handleBall = (r) =>
    commit([...events, { t: "ball", runs: r, extra: null, wicket: null }]);

  const handleExtra = (r) => {
    commit([...events, { t: "ball", runs: r, extra: extraType, wicket: null }]);
    setExtraType(null);
  };

  const handleUndo = () => commit(undoLast(events));
  const handleSwap = () => commit([...events, { t: "swap" }]);

  const handleWicket = () => setWicketOpen(true);

  const handleWicketConfirm = (wicket, r) => {
    commit([...events, { t: "ball", runs: r, extra: null, wicket }]);
    setWicketOpen(false);
  };

  // Exit is the only menu option, so the three dots go straight to the confirmation
  const handleExit = () => {
    Alert.alert(
      "Exit match?",
      "This deletes the match and everything scored so far. It can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Exit & Delete",
          style: "destructive",
          onPress: () => {
            deleteMatch(uid, match.id).catch(console.log);
            onExit();
          },
        },
      ],
    );
  };

  // Batters at the crease, in batting order
  const batterIds = inn
    ? [inn.striker, inn.nonStriker]
        .filter(Boolean)
        .sort(
          (a, b) => inn.battingOrder.indexOf(a) - inn.battingOrder.indexOf(b),
        )
    : [];
  const bowlerId = inn ? (inn.bowler ?? inn.lastOverBowler) : null;
  const bowlerStats = bowlerId ? inn.bowlers[bowlerId] : null;

  // This over
  const thisOver = inn?.thisOver ?? [];
  const overNo = inn
    ? inn.bowler
      ? Math.floor(balls / BALLS_PER_OVER) + 1
      : balls / BALLS_PER_OVER
    : 1;
  const overRuns = thisOver.reduce(
    (sum, b) => sum + b.runs + (b.extra === "wd" || b.extra === "nb" ? 1 : 0),
    0,
  );

  const legalInOver = thisOver.filter(
    (b) => b.extra !== "wd" && b.extra !== "nb",
  ).length;
  const emptySlots = Math.max(0, BALLS_PER_OVER - legalInOver);

  const strikerFirstName = inn?.striker
    ? nameOf(inn.striker).split(" ")[0]
    : null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>
            {match.teamA.name} vs {match.teamB.name}
          </Text>
          <Text style={styles.subtitle}>
            {phase === "completed"
              ? "Match complete"
              : phase === "inningsBreak"
                ? "Innings break"
                : `${inn && inn.number === 2 ? "2nd" : "1st"} innings`}{" "}
            · {formatLabel(match.overs)}
          </Text>
        </View>
        <Pressable hitSlop={10} onPress={handleExit}>
          <Feather name="more-vertical" size={20} color="#0F2A1D" />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Score card */}
        <View style={styles.scoreCard}>
          <View style={styles.scoreTop}>
            <Text style={styles.scoreTeam} numberOfLines={1}>
              {battingTeam.name}
            </Text>
            <Text style={styles.scoreBadge}>BATTING</Text>
          </View>
          <View style={styles.scoreMain}>
            <Text style={styles.scoreBig}>
              {runs}/{wickets}
            </Text>
            <View style={styles.scoreOvers}>
              <Text style={styles.oversBig}>
                {formatOvers(balls)} / {match.overs}.0
              </Text>
            </View>
          </View>
          <View style={styles.scoreBottom}>
            <Text style={styles.scoreSmall}>CRR {perOver(runs, balls)}</Text>
            <Text style={styles.scoreSmall}>{ballsLeft} balls remaining</Text>
          </View>
          {inn?.number === 2 && target != null ? (
            <View style={styles.chaseBar}>
              <Text style={styles.chaseText}>
                Target {target} · Need {need} from {ballsLeft} balls · RRR {rrr}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Batters and bowler */}
        {inn && live && (
          <View style={styles.tableCard}>
            <View style={styles.tableHead}>
              <Text style={[styles.th, styles.colName]}>BATTER</Text>
              <Text style={[styles.th, styles.colNum]}>R</Text>
              <Text style={[styles.th, styles.colNum]}>B</Text>
              <Text style={[styles.th, styles.colNum]}>4s</Text>
              <Text style={[styles.th, styles.colNum]}>6s</Text>
              <Text style={[styles.th, styles.colWide]}>SR</Text>
            </View>
            {batterIds.map((id) => {
              const b = inn.batters[id];
              const onStrike = id === inn.striker;
              return (
                <View key={id} style={styles.tableRow}>
                  <Text
                    style={[styles.td, styles.colName, onStrike && styles.bold]}
                    numberOfLines={1}
                  >
                    {nameOf(id)}
                    {onStrike ? " *" : ""}
                  </Text>
                  <Text style={[styles.td, styles.colNum, styles.bold]}>
                    {b.runs}
                  </Text>
                  <Text style={[styles.td, styles.colNum]}>{b.balls}</Text>
                  <Text style={[styles.td, styles.colNum]}>{b.fours}</Text>
                  <Text style={[styles.td, styles.colNum]}>{b.sixes}</Text>
                  <Text style={[styles.td, styles.colWide]}>
                    {perHundred(b.runs, b.balls)}
                  </Text>
                </View>
              );
            })}

            <View style={styles.divider} />

            <View style={styles.tableHead}>
              <Text style={[styles.th, styles.colName]}>BOWLER</Text>
              <Text style={[styles.th, styles.colNum]}>O</Text>
              <Text style={[styles.th, styles.colNum]}>M</Text>
              <Text style={[styles.th, styles.colNum]}>R</Text>
              <Text style={[styles.th, styles.colNum]}>W</Text>
              <Text style={[styles.th, styles.colWide]}>Econ</Text>
            </View>
            {bowlerStats && (
              <View style={styles.tableRow}>
                <Text
                  style={[styles.td, styles.colName, styles.bold]}
                  numberOfLines={1}
                >
                  {nameOf(bowlerId)}
                </Text>
                <Text style={[styles.td, styles.colNum]}>
                  {formatOvers(bowlerStats.balls)}
                </Text>
                <Text style={[styles.td, styles.colNum]}>
                  {bowlerStats.maidens}
                </Text>
                <Text style={[styles.td, styles.colNum]}>
                  {bowlerStats.runs}
                </Text>
                <Text style={[styles.td, styles.colNum, styles.bold]}>
                  {bowlerStats.wickets}
                </Text>
                <Text style={[styles.td, styles.colWide]}>
                  {perOver(bowlerStats.runs, bowlerStats.balls)}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* This over */}
        {inn && live && (
          <View style={styles.overBlock}>
            <View style={styles.overHeader}>
              <Text style={styles.overLabel}>This over · {overNo}</Text>
              <Text style={styles.overLabel}>{overRuns} runs</Text>
            </View>
            <ScrollView
              ref={overScroll}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dots}
              onContentSizeChange={() =>
                overScroll.current?.scrollToEnd({ animated: true })
              }
            >
              {thisOver.map((ball, i) => (
                <BallDot key={i} ball={ball} />
              ))}
              {Array.from({ length: emptySlots }, (_, i) => (
                <View key={`e${i}`} style={[styles.dot, styles.dotEmpty]}>
                  <Text style={styles.dotText}>-</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Run pad */}
        {live && (
          <>
            <View style={styles.padHeader}>
              <Text style={styles.padTitle}>SCORE THIS BALL</Text>
              {strikerFirstName ? (
                <Text style={styles.padStrike}>
                  {strikerFirstName} on strike *
                </Text>
              ) : null}
            </View>

            <View style={styles.padRow}>
              {[0, 1, 2].map((n) => (
                <PadButton
                  key={n}
                  label={String(n)}
                  onPress={() => handleBall(n)}
                  disabled={!canScore}
                />
              ))}
            </View>
            <View style={styles.padRow}>
              <PadButton
                label="3"
                onPress={() => handleBall(3)}
                disabled={!canScore}
              />
              <PadButton
                label="4"
                sub="FOUR"
                style={styles.padFour}
                textStyle={styles.padFourText}
                onPress={() => handleBall(4)}
                disabled={!canScore}
              />
              <PadButton
                label="6"
                sub="SIX"
                style={styles.padSix}
                textStyle={styles.padSixText}
                onPress={() => handleBall(6)}
                disabled={!canScore}
              />
            </View>

            <View style={styles.extrasRow}>
              {[
                ["wd", "Wide"],
                ["nb", "No Ball"],
                ["b", "Bye"],
                ["lb", "Leg Bye"],
              ].map(([type, label]) => (
                <Pressable
                  key={type}
                  style={[styles.extraButton, !canScore && styles.padDisabled]}
                  onPress={() => setExtraType(type)}
                  disabled={!canScore}
                >
                  <Text style={styles.extraText}>{label}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.actionRow}>
              <Pressable
                style={[
                  styles.actionButton,
                  styles.wicketButton,
                  !canScore && styles.padDisabled,
                ]}
                onPress={handleWicket}
                disabled={!canScore}
              >
                <Feather name="x-circle" size={18} color="#FFFFFF" />
                <Text style={styles.wicketText}>Wicket</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.actionButton,
                  events.length <= 1 && styles.padDisabled,
                ]}
                onPress={handleUndo}
                disabled={events.length <= 1}
              >
                <Feather name="corner-up-left" size={16} color="#0F2A1D" />
                <Text style={styles.actionText}>Undo</Text>
              </Pressable>
              <Pressable
                style={[styles.actionButton, !canScore && styles.padDisabled]}
                onPress={handleSwap}
                disabled={!canScore}
              >
                <Feather name="repeat" size={16} color="#0F2A1D" />
                <Text style={styles.actionText}>Swap Strike</Text>
              </Pressable>
            </View>
          </>
        )}

        {/* Final result: full page */}
        {phase === "completed" &&
          state.result &&
          (() => {
            const { topScorer, bestBowler } = matchHighlights(state.innings);
            return (
              <ResultModal
                result={state.result}
                winnerName={
                  state.result.winner === "tie"
                    ? null
                    : teamOf(state.result.winner).name
                }
                lines={state.innings.map((i) => ({
                  name: teamOf(i.battingSlot).name,
                  color: teamOf(i.battingSlot).color ?? "#0B6E3D",
                  runs: i.runs,
                  wickets: i.wickets,
                  balls: i.balls,
                }))}
                topScorer={
                  topScorer && { ...topScorer, name: nameOf(topScorer.id) }
                }
                bestBowler={
                  bestBowler && { ...bestBowler, name: nameOf(bestBowler.id) }
                }
                onDone={onExit}
                onUndo={handleUndo}
              />
            );
          })()}
      </ScrollView>

      {/* Sheets and modals (only one shows at a time) */}
      {phase === "openers" && (
        <OpeningSheet
          battingTeam={battingTeam}
          bowlingTeam={bowlingTeam}
          onExit={handleExit}
          onConfirm={({ strikerId, nonStrikerId, bowlerId: openingBowler }) =>
            commit([
              ...events,
              {
                t: "start",
                inn: inningsNo,
                strikerId,
                nonStrikerId,
                bowlerId: openingBowler,
              },
            ])
          }
        />
      )}

      {phase === "needBowler" && (
        <PlayerPickerSheet
          title="Select next bowler"
          subtitle={`${bowlingTeam.name} · over ${overNo} of ${match.overs}`}
          players={bowlingTeam.players}
          disabledIds={[inn.lastOverBowler]}
          disabledNote="Bowled last over"
          onSelect={(playerId) =>
            commit([...events, { t: "bowler", playerId }])
          }
        />
      )}

      {phase === "needBatter" && (
        <PlayerPickerSheet
          title="Select next batter"
          subtitle={`${battingTeam.name} · ${runs}/${wickets}`}
          players={battingTeam.players.filter(
            (p) => !inn.battingOrder.includes(p.id),
          )}
          onSelect={(playerId) =>
            commit([...events, { t: "batter", playerId }])
          }
          footerLabel="Undo wicket"
          onFooter={handleUndo}
        />
      )}

      {wicketOpen && phase === "playing" && (
        <WicketSheet
          striker={{ id: inn.striker, name: nameOf(inn.striker) }}
          nonStriker={{ id: inn.nonStriker, name: nameOf(inn.nonStriker) }}
          bowlerId={inn.bowler}
          bowlingPlayers={bowlingTeam.players}
          onConfirm={handleWicketConfirm}
          onClose={() => setWicketOpen(false)}
        />
      )}

      {extraType && (
        <ExtrasSheet
          type={extraType}
          onSelect={handleExtra}
          onClose={() => setExtraType(null)}
        />
      )}

      {phase === "inningsBreak" && !startingNext && (
        <InningsBreakModal
          teamName={battingTeam.name}
          runs={runs}
          wickets={wickets}
          balls={balls}
          chasingName={teamOf(secondBattingSlot).name}
          target={state.target}
          overs={match.overs}
          onStart={() => setStartingNext(true)}
          onBack={handleUndo}
        />
      )}

      {phase === "inningsBreak" && startingNext && (
        <OpeningSheet
          battingTeam={teamOf(secondBattingSlot)}
          bowlingTeam={teamOf(match.battingFirst)}
          onCancel={() => setStartingNext(false)}
          onExit={handleExit}
          onConfirm={({ strikerId, nonStrikerId, bowlerId: openingBowler }) => {
            commit([
              ...events,
              {
                t: "start",
                inn: 2,
                strikerId,
                nonStrikerId,
                bowlerId: openingBowler,
              },
            ]);
            setStartingNext(false);
          }}
        />
      )}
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
    gap: 12,
    marginTop: 12,
    marginBottom: 14,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F2A1D",
  },
  subtitle: {
    fontSize: 12,
    color: "#6B7A70",
    marginTop: 2,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  scoreCard: {
    backgroundColor: "#0B6E3D",
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 18,
  },
  scoreTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  scoreTeam: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  scoreBadge: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    color: "#CFE6D6",
  },
  scoreMain: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 4,
  },
  scoreBig: {
    fontSize: 52,
    lineHeight: 58,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  scoreOvers: {
    alignItems: "flex-end",
    paddingBottom: 10,
  },
  oversBig: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  scoreBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  scoreSmall: {
    fontSize: 12,
    color: "#E4F1E8",
  },
  chaseBar: {
    marginTop: 9,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.25)",
  },
  chaseText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  tableCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 11,
  },
  tableHead: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
  },
  th: {
    fontSize: 11,
    fontWeight: "600",
    color: "#6B7A70",
  },
  td: {
    fontSize: 14,
    color: "#0F2A1D",
  },
  bold: {
    fontWeight: "700",
  },
  colName: {
    flex: 1,
  },
  colNum: {
    width: 34,
    textAlign: "right",
  },
  colWide: {
    width: 56,
    textAlign: "right",
  },
  divider: {
    height: 1,
    backgroundColor: "#EEF1EC",
    marginVertical: 8,
  },
  overBlock: {
    marginTop: 11,
  },
  overHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  overLabel: {
    fontSize: 12,
    color: "#6B7A70",
  },
  dots: {
    flexDirection: "row",
    gap: 8,
  },
  dot: {
    minWidth: 34,
    height: 34,
    paddingHorizontal: 6,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  dotText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#6B7A70",
  },
  dotEmpty: {
    backgroundColor: "#E8ECE6",
  },
  dotNormal: {
    backgroundColor: "#E8ECE6",
  },
  dotNormalText: {
    color: "#0F2A1D",
  },
  dotFour: {
    backgroundColor: "#E3ECFB",
  },
  dotFourText: {
    color: "#2260A8",
  },
  dotSix: {
    backgroundColor: "#FBF0CC",
  },
  dotSixText: {
    color: "#8A6A00",
  },
  dotWicket: {
    backgroundColor: "#C0392B",
  },
  dotWicketText: {
    color: "#FFFFFF",
  },
  dotExtra: {
    backgroundColor: "#FCE8DA",
  },
  dotExtraText: {
    color: "#A0521D",
  },
  padHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 17,
    marginBottom: 9,
  },
  padTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: "#6B7A70",
  },
  padStrike: {
    fontSize: 11,
    fontWeight: "600",
    color: "#0B6E3D",
  },
  padRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  padButton: {
    flex: 1,
    height: 61,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE3DC",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  padText: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0F2A1D",
  },
  padSub: {
    fontSize: 9,
    fontWeight: "700",
    marginTop: 8,
  },
  padFour: {
    backgroundColor: "#E3ECFB",
    borderColor: "#E3ECFB",
  },
  padFourText: {
    color: "#2260A8",
  },
  padSix: {
    backgroundColor: "#FBF0CC",
    borderColor: "#FBF0CC",
  },
  padSixText: {
    color: "#8A6A00",
  },
  padDisabled: {
    opacity: 0.4,
  },
  extrasRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  extraButton: {
    flex: 1,
    height: 46,
    backgroundColor: "#FCE8DA",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  extraText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#A0521D",
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    flex: 1,
    height: 50,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE3DC",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  actionText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0F2A1D",
  },
  wicketButton: {
    backgroundColor: "#C0392B",
    borderColor: "#C0392B",
  },
  wicketText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
