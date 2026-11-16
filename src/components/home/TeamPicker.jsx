import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const getInitials = (name) => {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
};

const playersLabel = (team) => {
  const count = team.players?.length ?? 0;
  return `${count} ${count === 1 ? "player" : "players"}`;
};

function TeamCard({ team, onPress }) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      {team ? (
        <View style={[styles.avatar, { backgroundColor: team.color }]}>
          <Text style={styles.avatarText}>{getInitials(team.name)}</Text>
        </View>
      ) : (
        <View style={[styles.avatar, styles.avatarEmpty]}>
          <Feather name="plus" size={20} color="#0B6E3D" />
        </View>
      )}

      <Text
        style={[styles.cardName, !team && styles.cardNameEmpty]}
        numberOfLines={1}
      >
        {team ? team.name : "Select team"}
      </Text>

      <View style={styles.cardSubRow}>
        <Text style={styles.cardSub}>
          {team ? `${playersLabel(team)} · Change` : "Tap to choose"}
        </Text>
        <Feather name="chevron-down" size={14} color="#0B6E3D" />
      </View>
    </Pressable>
  );
}

export default function TeamPicker({
  teams,
  loading,
  teamA,
  teamB,
  onSelectA,
  onSelectB,
  onGoToTeams,
}) {
  const insets = useSafeAreaInsets();
  // which slot's sheet is open: "A", "B", or null
  const [openSlot, setOpenSlot] = useState(null);

  const currentTeam = openSlot === "A" ? teamA : teamB;
  const otherTeam = openSlot === "A" ? teamB : teamA;
  const hasSelectable = teams.some((t) => t.id !== otherTeam?.id);

  const handleSelect = (team) => {
    const alreadySelected = team.id === currentTeam?.id;
    const nextId = alreadySelected ? null : team.id;

    if (openSlot === "A") onSelectA(nextId);
    else onSelectB(nextId);
    setOpenSlot(null);
  };

  const handleGoToTeams = () => {
    setOpenSlot(null);
    onGoToTeams();
  };

  return (
    <View>
      <View style={styles.row}>
        <TeamCard team={teamA} onPress={() => setOpenSlot("A")} />
        <TeamCard team={teamB} onPress={() => setOpenSlot("B")} />
        <View style={styles.vsBadge} pointerEvents="none">
          <Text style={styles.vsText}>vs</Text>
        </View>
      </View>

      <Modal
        visible={openSlot !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setOpenSlot(null)}
      >
        <View style={styles.overlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setOpenSlot(null)}
          />

          <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.handle} />
            <Text style={styles.sheetTitle}>
              {openSlot === "A" ? "Choose first team" : "Choose second team"}
            </Text>

            {loading ? (
              <ActivityIndicator style={styles.loader} color="#0B6E3D" />
            ) : (
              <>
                {teams.length > 0 && (
                  <ScrollView
                    style={styles.list}
                    showsVerticalScrollIndicator={false}
                  >
                    {teams.map((team) => {
                      const disabled = team.id === otherTeam?.id;
                      const selected = team.id === currentTeam?.id;
                      return (
                        <Pressable
                          key={team.id}
                          style={[styles.option, disabled && styles.disabled]}
                          disabled={disabled}
                          onPress={() => handleSelect(team)}
                        >
                          <View
                            style={[
                              styles.optionAvatar,
                              { backgroundColor: team.color },
                            ]}
                          >
                            <Text style={styles.avatarText}>
                              {getInitials(team.name)}
                            </Text>
                          </View>
                          <View style={styles.optionInfo}>
                            <Text style={styles.optionName} numberOfLines={1}>
                              {team.name}
                            </Text>
                            <Text style={styles.optionSub}>
                              {disabled
                                ? "Already picked for the other side"
                                : playersLabel(team)}
                            </Text>
                          </View>
                          {selected && (
                            <Feather name="check" size={20} color="#0B6E3D" />
                          )}
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                )}

                {!hasSelectable && (
                  <View style={styles.emptyBox}>
                    <Text style={styles.emptyTitle}>
                      {teams.length === 0
                        ? "You don't have any teams yet"
                        : "You need at least two teams to play"}
                    </Text>
                    <Text style={styles.emptyText}>
                      Create your teams first, then come back to set up a match.
                    </Text>
                    <Pressable
                      style={styles.emptyButton}
                      onPress={handleGoToTeams}
                    >
                      <Feather name="users" size={16} color="#FFFFFF" />
                      <Text style={styles.emptyButtonText}>Go to Teams</Text>
                    </Pressable>
                  </View>
                )}
              </>
            )}

            <Pressable
              style={styles.cancelButton}
              onPress={() => setOpenSlot(null)}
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
  row: {
    flexDirection: "row",
    gap: 12,
  },
  card: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  avatarEmpty: {
    backgroundColor: "#E1EEE4",
    borderWidth: 1,
    borderColor: "#B9D3C0",
    borderStyle: "dashed",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  cardName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0F2A1D",
    marginBottom: 4,
  },
  cardNameEmpty: {
    color: "#6B7A70",
  },
  cardSubRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  cardSub: {
    fontSize: 12,
    color: "#0B6E3D",
  },
  vsBadge: {
    position: "absolute",
    left: "50%",
    top: "50%",
    marginLeft: -16,
    marginTop: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E1EEE4",
    borderWidth: 2,
    borderColor: "#F4F6F1",
    alignItems: "center",
    justifyContent: "center",
  },
  vsText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#6B7A70",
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
  sheetTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F2A1D",
    marginBottom: 14,
  },
  loader: {
    marginVertical: 24,
  },
  list: {
    maxHeight: 320,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  disabled: {
    opacity: 0.45,
  },
  optionAvatar: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  optionInfo: {
    flex: 1,
  },
  optionName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0F2A1D",
  },
  optionSub: {
    fontSize: 12,
    color: "#6B7A70",
    marginTop: 2,
  },
  emptyBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0F2A1D",
    marginBottom: 6,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 13,
    color: "#6B7A70",
    textAlign: "center",
    marginBottom: 14,
  },
  emptyButton: {
    height: 44,
    paddingHorizontal: 20,
    backgroundColor: "#0B6E3D",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  emptyButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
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
});
