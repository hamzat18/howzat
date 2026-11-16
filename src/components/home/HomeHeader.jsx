import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function HomeHeader({ onLogout }) {
  const insets = useSafeAreaInsets();
  const [menuVisible, setMenuVisible] = useState(false);

  // Close the sheet first, then show the alert after it has dismissed
  // (showing an Alert while a Modal is still closing can fail on iOS)
  const handleLogoutPress = () => {
    setMenuVisible(false);
    setTimeout(() => {
      Alert.alert("Log out?", "You'll need to sign in again.", [
        { text: "Cancel", style: "cancel" },
        { text: "Log Out", style: "destructive", onPress: onLogout },
      ]);
    }, 300);
  };

  return (
    <View style={styles.header}>
      <Text style={styles.title}>Let's play.</Text>

      <Pressable
        style={styles.menuButton}
        hitSlop={10}
        onPress={() => setMenuVisible(true)}
      >
        <Feather name="more-horizontal" size={20} color="#0B6E3D" />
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

            <Pressable style={styles.option} onPress={handleLogoutPress}>
              <View style={styles.optionIcon}>
                <Feather name="log-out" size={18} color="#C0392B" />
              </View>
              <Text style={styles.optionText}>Logout</Text>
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
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E1EEE4",
    alignItems: "center",
    justifyContent: "center",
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
    paddingVertical: 14,
    paddingHorizontal: 14,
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
});
