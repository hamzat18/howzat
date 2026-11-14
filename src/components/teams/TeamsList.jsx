import { Feather } from "@expo/vector-icons";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import TeamCard from "./TeamCard";

export default function TeamsList({
  teams,
  loading,
  onNewTeam,
  onEdit,
  onDelete,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your teams</Text>
        <Pressable style={styles.newTeamButton} onPress={onNewTeam}>
          <Feather name="plus" size={16} color="#0B6E3D" />
          <Text style={styles.newTeamText}>New Team</Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loader} color="#0B6E3D" />
      ) : teams.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No teams yet</Text>
          <Text style={styles.emptyText}>
            Tap New Team to build your first squad.
          </Text>
        </View>
      ) : (
        <FlatList
          data={teams}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TeamCard
              team={item}
              onEdit={() => onEdit(item)}
              onDelete={() => onDelete(item)}
            />
          )}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.sectionRow}>
              <Text style={styles.sectionLabel}>MY TEAMS · {teams.length}</Text>
            </View>
          }
          ListFooterComponent={
            <View style={styles.footer}>
              <Feather name="cloud" size={12} color="#6B7A70" />
              <Text style={styles.footerText}>
                Your teams are saved and ready to play.
              </Text>
            </View>
          }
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
    justifyContent: "space-between",
    marginTop: 24,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0F2A1D",
  },
  newTeamButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  newTeamText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0B6E3D",
  },
  loader: {
    marginTop: 40,
  },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
    color: "#6B7A70",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 8,
    marginBottom: 16,
  },
  footerText: {
    fontSize: 12,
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
