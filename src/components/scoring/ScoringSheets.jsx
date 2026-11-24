import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Shared bottom-sheet shell. If onClose is not given, the sheet can't be dismissed.
function SheetModal({ title, subtitle, onClose, children }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onClose ?? (() => {})}
    >
      <View style={styles.overlay}>
        {onClose && (
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        )}
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.handle} />
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          {children}
        </View>
      </View>
    </Modal>
  );
}

function PlayerList({ players, disabledIds = [], disabledNote, onSelect }) {
  return (
    <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
      {players.map((player) => {
        const disabled = disabledIds.includes(player.id);
        return (
          <Pressable
            key={player.id}
            style={[styles.option, disabled && styles.optionDisabled]}
            disabled={disabled}
            onPress={() => onSelect(player.id)}
          >
            <Text style={styles.optionText}>{player.name}</Text>
            {disabled && disabledNote ? (
              <Text style={styles.optionNote}>{disabledNote}</Text>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// Generic one-pick sheet (new bowler now; new batter and fielder later)
export function PlayerPickerSheet({
  title,
  subtitle,
  players,
  disabledIds,
  disabledNote,
  onSelect,
  onClose,
  footerLabel,
  onFooter,
}) {
  return (
    <SheetModal title={title} subtitle={subtitle} onClose={onClose}>
      <PlayerList
        players={players}
        disabledIds={disabledIds}
        disabledNote={disabledNote}
        onSelect={onSelect}
      />
      {footerLabel ? (
        <Pressable style={styles.cancelButton} onPress={onFooter}>
          <Text style={[styles.cancelText, styles.footerDanger]}>
            {footerLabel}
          </Text>
        </Pressable>
      ) : null}
    </SheetModal>
  );
}

// Start of an innings: striker, non-striker, opening bowler
export function OpeningSheet({ battingTeam, bowlingTeam, onConfirm, onExit }) {
  const [step, setStep] = useState(0);
  const [strikerId, setStrikerId] = useState(null);
  const [nonStrikerId, setNonStrikerId] = useState(null);

  const titles = [
    "Select striker",
    "Select non-striker",
    "Select opening bowler",
  ];
  const teamName = step < 2 ? battingTeam.name : bowlingTeam.name;

  const handleSelect = (id) => {
    if (step === 0) {
      setStrikerId(id);
      setStep(1);
    } else if (step === 1) {
      setNonStrikerId(id);
      setStep(2);
    } else {
      onConfirm({ strikerId, nonStrikerId, bowlerId: id });
    }
  };

  return (
    <SheetModal
      title={titles[step]}
      subtitle={`${teamName} · step ${step + 1} of 3`}
    >
      <PlayerList
        players={step < 2 ? battingTeam.players : bowlingTeam.players}
        disabledIds={step === 1 ? [strikerId] : []}
        disabledNote="On strike"
        onSelect={handleSelect}
      />
      <View style={styles.footerRow}>
        {step > 0 ? (
          <Pressable hitSlop={10} onPress={() => setStep(step - 1)}>
            <Text style={styles.footerLink}>Back</Text>
          </Pressable>
        ) : (
          <View />
        )}
        <Pressable hitSlop={10} onPress={onExit}>
          <Text style={[styles.footerLink, styles.footerDanger]}>
            Exit match
          </Text>
        </Pressable>
      </View>
    </SheetModal>
  );
}

const EXTRA_INFO = {
  wd: {
    title: "Wide",
    subtitle: "1 run is added automatically. Any extra runs run?",
    max: 4,
  },
  nb: {
    title: "No Ball",
    subtitle: "1 run is added automatically. Runs off the bat or run?",
    max: 6,
  },
  b: { title: "Bye", subtitle: "How many byes were run?", max: 4 },
  lb: { title: "Leg Bye", subtitle: "How many leg byes were run?", max: 4 },
};

export function ExtrasSheet({ type, onSelect, onClose }) {
  const info = EXTRA_INFO[type];
  const options = Array.from({ length: info.max + 1 }, (_, i) => i);

  return (
    <SheetModal title={info.title} subtitle={info.subtitle} onClose={onClose}>
      <View style={styles.grid}>
        {options.map((n) => (
          <Pressable
            key={n}
            style={styles.gridItem}
            onPress={() => onSelect(n)}
          >
            <Text style={styles.gridText}>{n}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable style={styles.cancelButton} onPress={onClose}>
        <Text style={styles.cancelText}>Cancel</Text>
      </Pressable>
    </SheetModal>
  );
}

const WICKET_TYPES = [
  { key: "bowled", label: "Bowled" },
  { key: "caught", label: "Caught" },
  { key: "lbw", label: "LBW" },
  { key: "runout", label: "Run out" },
  { key: "stumped", label: "Stumped" },
  { key: "hitwicket", label: "Hit wicket" },
];

// striker / nonStriker: { id, name }. onConfirm(wicket, runs)
export function WicketSheet({
  striker,
  nonStriker,
  bowlerId,
  bowlingPlayers,
  onConfirm,
  onClose,
}) {
  const [step, setStep] = useState("type"); // type | who | fielder | runs
  const [type, setType] = useState(null);
  const [outId, setOutId] = useState(striker.id);
  const [fielderId, setFielderId] = useState(null);

  const goBack = () => {
    if (step === "runs") setStep("fielder");
    else if (step === "fielder") setStep(type === "runout" ? "who" : "type");
    else setStep("type");
  };

  const handleType = (key) => {
    setType(key);
    if (key === "caught" || key === "stumped") setStep("fielder");
    else if (key === "runout") setStep("who");
    else onConfirm({ type: key, outId: striker.id, fielderId: null }, 0);
  };

  const handleFielder = (id) => {
    if (type === "runout") {
      setFielderId(id);
      setStep("runs");
    } else {
      onConfirm({ type, outId: striker.id, fielderId: id }, 0);
    }
  };

  let title = "How was the batter out?";
  let subtitle = "";
  if (step === "who") title = "Who was run out?";
  if (step === "fielder") {
    title =
      type === "caught"
        ? "Caught by"
        : type === "stumped"
          ? "Stumped by"
          : "Run out by";
    subtitle = "Select the fielder";
  }
  if (step === "runs") {
    title = "Runs completed";
    subtitle = "Runs completed before the run out";
  }

  return (
    <SheetModal title={title} subtitle={subtitle} onClose={onClose}>
      {step === "type" && (
        <View style={styles.grid}>
          {WICKET_TYPES.map((t) => (
            <Pressable
              key={t.key}
              style={styles.typeItem}
              onPress={() => handleType(t.key)}
            >
              <Text style={styles.optionText}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {step === "who" && (
        <View style={styles.list}>
          {[striker, nonStriker].map((p, i) => (
            <Pressable
              key={p.id}
              style={styles.option}
              onPress={() => {
                setOutId(p.id);
                setStep("fielder");
              }}
            >
              <Text style={styles.optionText}>{p.name}</Text>
              <Text style={styles.optionNote}>
                {i === 0 ? "On strike" : "Non-striker"}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {step === "fielder" && (
        <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
          {type === "caught" && (
            <Pressable
              style={[styles.option, styles.optionHighlight]}
              onPress={() => handleFielder(bowlerId)}
            >
              <Text style={styles.optionText}>Caught & bowled</Text>
            </Pressable>
          )}
          {type === "runout" && (
            <Pressable
              style={[styles.option, styles.optionHighlight]}
              onPress={() => handleFielder(null)}
            >
              <Text style={styles.optionText}>Skip (not sure)</Text>
            </Pressable>
          )}
          {bowlingPlayers.map((p) => (
            <Pressable
              key={p.id}
              style={styles.option}
              onPress={() => handleFielder(p.id)}
            >
              <Text style={styles.optionText}>{p.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {step === "runs" && (
        <View style={styles.grid}>
          {[0, 1, 2, 3].map((n) => (
            <Pressable
              key={n}
              style={styles.gridItem}
              onPress={() => onConfirm({ type: "runout", outId, fielderId }, n)}
            >
              <Text style={styles.gridText}>{n}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <View style={styles.footerRow}>
        {step !== "type" ? (
          <Pressable hitSlop={10} onPress={goBack}>
            <Text style={styles.footerLink}>Back</Text>
          </Pressable>
        ) : (
          <View />
        )}
        <Pressable hitSlop={10} onPress={onClose}>
          <Text style={styles.footerLink}>Cancel</Text>
        </Pressable>
      </View>
    </SheetModal>
  );
}

const styles = StyleSheet.create({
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
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F2A1D",
  },
  subtitle: {
    fontSize: 13,
    color: "#6B7A70",
    marginTop: 4,
  },
  list: {
    maxHeight: 360,
    marginTop: 14,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  optionDisabled: {
    opacity: 0.45,
  },
  optionText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F2A1D",
  },
  optionNote: {
    fontSize: 12,
    color: "#6B7A70",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
    paddingHorizontal: 4,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7A70",
  },
  footerDanger: {
    color: "#C0392B",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 16,
  },
  gridItem: {
    width: "22%",
    height: 56,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  gridText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F2A1D",
  },
  cancelButton: {
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#6B7A70",
  },
  typeItem: {
    width: "47%",
    height: 56,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  optionHighlight: {
    backgroundColor: "#E1EEE4",
  },
});
