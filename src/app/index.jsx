import { Feather } from "@expo/vector-icons";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import AuthScreen from "../components/auth/AuthScreen";
import MatchSetupScreen from "../components/home/MatchSetupScreen";
import ScoringScreen from "../components/scoring/ScoringScreen";
import TeamsScreen from "../components/teams/TeamsScreen";
import HistoryScreen from "../components/history/HistoryScreen";
import { auth } from "../firebase/firebaseConfig";

const TABS = [
  { key: "teams", label: "Teams", icon: "users" },
  { key: "home", label: "Home", icon: "home" },
  { key: "history", label: "History", icon: "clock" },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("home");
  const [activeMatch, setActiveMatch] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return unsubscribe;
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.log(error);
    }
  };

  if (!user) {
    return <AuthScreen />;
  }

  // While a match is active, the scoring screen replaces the tabs
  if (activeMatch) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <ScoringScreen
            uid={user.uid}
            match={activeMatch}
            onExit={() => setActiveMatch(null)}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.content}>
        {activeTab === "teams" && <TeamsScreen uid={user.uid} />}
        {activeTab === "home" && (
          <MatchSetupScreen
            uid={user.uid}
            onLogout={handleLogout}
            onGoToTeams={() => setActiveTab("teams")}
            onStartMatch={setActiveMatch}
          />
        )}
        {activeTab === "history" && <HistoryScreen uid={user.uid} />}
      </View>

      <View style={[styles.tabBar, { paddingBottom: insets.bottom + 4 }]}>
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              style={[styles.tabItem, active && styles.tabItemActive]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Feather
                name={tab.icon}
                size={20}
                color={active ? "#0B6E3D" : "#6B7A70"}
              />
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6F1",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E3E8E1",
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
  },
  tabItemActive: {
    backgroundColor: "#E1EEE4",
  },
  tabLabel: {
    fontSize: 12,
    color: "#6B7A70",
  },
  tabLabelActive: {
    color: "#0B6E3D",
    fontWeight: "700",
  },
});
