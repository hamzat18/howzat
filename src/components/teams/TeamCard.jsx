import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  Alert,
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

export default function TeamCard({ team, onEdit, onDelete }) {
  const insets = useSafeAreaInsets();
  const [menuVisible, setMenuVisible] = useState(false);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const count = team.players?.length ?? 0;
  const playersText = `${count} ${count === 1 ? "player" : "players"}`;

  // Close the sheet first, then run the action after it has dismissed
  const closeThen = (action) => {
    setMenuVisible(false);
    setTimeout(action, 300);
  };

  const confirmDelete = () => {
    Alert.alert(
      "Delete team?",
      `"${team.name}" and its squad will be permanently removed.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: onDelete },
      ],
    );
  };

  return (
    <Pressable style={styles.card} onPress={() => setDetailsVisible(true)}>
      <View style={[styles.avatar, { backgroundColor: team.color }]}>
        <Text style={styles.avatarText}>{getInitials(team.name)}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name}>{team.name}</Text>
        <Text style={styles.count}>{playersText}</Text>
      </View>

      <Pressable hitSlop={10} onPress={() => setMenuVisible(true)}>
        <Feather name="more-horizontal" size={20} color="#6B7A70" />
      </Pressable>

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

            <View style={styles.sheetHeader}>
              <View style={[styles.avatar, { backgroundColor: team.color }]}>
                <Text style={styles.avatarText}>{getInitials(team.name)}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>{team.name}</Text>
                <Text style={styles.count}>{playersText}</Text>
              </View>
            </View>

            <Pressable style={styles.option} onPress={() => closeThen(onEdit)}>
              <View style={styles.optionIcon}>
                <Feather name="edit-2" size={18} color="#0B6E3D" />
              </View>
              <Text style={styles.optionText}>Edit team</Text>
            </Pressable>

            <Pressable
              style={styles.option}
              onPress={() => closeThen(confirmDelete)}
            >
              <View style={[styles.optionIcon, styles.optionIconDanger]}>
                <Feather name="trash-2" size={18} color="#C0392B" />
              </View>
              <Text style={[styles.optionText, styles.optionTextDanger]}>
                Delete team
              </Text>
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
      <Modal
        visible={detailsVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailsVisible(false)}
      >
        <View style={styles.overlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setDetailsVisible(false)}
          />

          <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.handle} />

            <View style={styles.sheetHeader}>
              <View style={[styles.avatar, { backgroundColor: team.color }]}>
                <Text style={styles.avatarText}>{getInitials(team.name)}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>{team.name}</Text>
                <Text style={styles.count}>{playersText}</Text>
              </View>
            </View>

            <ScrollView
              style={styles.playerList}
              showsVerticalScrollIndicator={false}
            >
              {count === 0 ? (
                <Text style={styles.emptyPlayers}>No players added yet.</Text>
              ) : (
                team.players.map((player, index) => (
                  <View
                    key={player.id}
                    style={[
                      styles.playerRow,
                      index < count - 1 && styles.playerRowBorder,
                    ]}
                  >
                    <Text style={styles.playerNumber}>{index + 1}</Text>
                    <Text style={styles.playerName}>{player.name}</Text>
                    {team.captainId === player.id && (
                      <Text style={styles.captainBadge}>C</Text>
                    )}
                  </View>
                ))
              )}
            </ScrollView>

            <Pressable
              style={styles.cancelButton}
              onPress={() => setDetailsVisible(false)}
            >
              <Text style={styles.cancelText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F2A1D",
  },
  count: {
    fontSize: 13,
    color: "#6B7A70",
    marginTop: 2,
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
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  optionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#E1EEE4",
    alignItems: "center",
    justifyContent: "center",
  },
  optionIconDanger: {
    backgroundColor: "#FBE6E3",
  },
  optionText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F2A1D",
  },
  optionTextDanger: {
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
  playerList: {
    maxHeight: 360,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  playerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  playerRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#EEF1EC",
  },
  playerNumber: {
    width: 20,
    fontSize: 13,
    color: "#6B7A70",
  },
  playerName: {
    flex: 1,
    fontSize: 15,
    color: "#0F2A1D",
  },
  captainBadge: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0B6E3D",
    backgroundColor: "#E1EEE4",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: "hidden",
  },
  emptyPlayers: {
    fontSize: 14,
    color: "#6B7A70",
    textAlign: "center",
    paddingVertical: 20,
  },
});
