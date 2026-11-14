import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function PlayerRow({
  player,
  isCaptain,
  isLast,
  onToggleCaptain,
  onEdit,
  onDelete,
}) {
  return (
    <View style={[styles.row, !isLast && styles.rowBorder]}>
      <Pressable style={styles.nameWrap} onPress={onToggleCaptain}>
        <Text style={styles.name}>{player.name}</Text>
        {isCaptain && <Text style={styles.captain}>· C</Text>}
      </Pressable>

      <Pressable hitSlop={10} onPress={onEdit}>
        <Feather name="edit-2" size={16} color="#6B7A70" />
      </Pressable>
      <Pressable hitSlop={10} onPress={onDelete}>
        <Feather name="trash-2" size={16} color="#C0392B" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 20,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#EEF1EC",
  },
  nameWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  name: {
    fontSize: 14,
    color: "#0F2A1D",
  },
  captain: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0B6E3D",
  },
});
