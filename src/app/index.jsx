import {
  Text,
  View,
  StyleSheet,
  Image,
  TextInput,
  Pressable,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import { auth } from "../firebase/firebaseConfig";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

export default function HomeScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return unsubscribe;
  }, []);

  const handleSignup = async () => {
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(getErrorMessage(err.code));
    }
  };

  const handleLogin = async () => {
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(getErrorMessage(err.code));
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.log(error);
    }
  };

  const switchScreen = (toSignup) => {
    setIsSignup(toSignup);
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    setError("");
  };

  const getErrorMessage = (code) => {
    switch (code) {
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/invalid-credential":
      case "auth/user-not-found":
      case "auth/wrong-password":
        return "Incorrect email or password.";
      case "auth/missing-password":
        return "Please enter your password.";
      case "auth/email-already-in-use":
        return "An account with this email already exists.";
      case "auth/weak-password":
        return "Password must be at least 6 characters.";
      case "auth/too-many-requests":
        return "Too many attempts. Please try again later.";
      case "auth/network-request-failed":
        return "Network error. Check your connection.";
      default:
        return "Something went wrong. Please try again.";
    }
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Image
            source={require("../../assets/images/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <View>
            <Text style={styles.brandName}>Howzat</Text>
            <Text style={styles.brandTagline}>Score every ball.</Text>
          </View>
        </View>

        {isSignup ? (
          <View style={styles.loginContainer}>
            <Text style={styles.loginTitle}>Create your account</Text>

            <Text style={styles.label}>Email address</Text>
            <TextInput
              style={styles.loginInput}
              placeholder="you@example.com"
              placeholderTextColor="#7A857D"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordWrapper}>
              <TextInput
                style={styles.passwordInput}
                placeholder="At least 8 characters"
                placeholderTextColor="#7A857D"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Feather
                  name={showPassword ? "eye" : "eye-off"}
                  size={20}
                  color="#5B675F"
                />
              </Pressable>
            </View>

            <Text style={styles.label}>Confirm password</Text>
            <View style={styles.passwordWrapper}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Re-enter your password"
                placeholderTextColor="#7A857D"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
              />
              <Pressable
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <Feather
                  name={showConfirmPassword ? "eye" : "eye-off"}
                  size={20}
                  color="#5B675F"
                />
              </Pressable>
            </View>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            <Pressable style={styles.loginButton} onPress={handleSignup}>
              <Feather name="arrow-right" size={18} color="#FFFFFF" />
              <Text style={styles.loginButtonText}>Create Account</Text>
            </Pressable>

            <View style={styles.createAccountRow}>
              <Text style={styles.createAccountText}>
                Already on the team?{" "}
              </Text>
              <Pressable onPress={() => switchScreen(false)}>
                <Text style={styles.createAccountLink}>Log in</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.loginContainer}>
            <Text style={styles.loginTitle}>Log in to your account</Text>

            <Text style={styles.label}>Email address</Text>
            <TextInput
              style={styles.loginInput}
              placeholder="you@example.com"
              placeholderTextColor="#7A857D"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordWrapper}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor="#7A857D"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Feather
                  name={showPassword ? "eye" : "eye-off"}
                  size={20}
                  color="#5B675F"
                />
              </Pressable>
            </View>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            <Pressable style={styles.loginButton} onPress={handleLogin}>
              <Feather name="arrow-right" size={18} color="#FFFFFF" />
              <Text style={styles.loginButtonText}>Log In</Text>
            </Pressable>

            <View style={styles.createAccountRow}>
              <Text style={styles.createAccountText}>New to the team? </Text>
              <Pressable onPress={() => switchScreen(true)}>
                <Text style={styles.createAccountLink}>Create account</Text>
              </Pressable>
            </View>
          </View>
        )}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Pressable onPress={handleLogout}>
        <Text>Logout</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6F1",
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 24,
  },
  logo: {
    width: 45,
    height: 45,
  },
  brandName: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0B6E3D",
  },
  brandTagline: {
    fontSize: 13,
    color: "#6B7A70",
  },
  loginContainer: {
    flex: 1,
    justifyContent: "center",
    paddingBottom: 60,
  },
  loginTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0F2A1D",
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F2A1D",
    marginBottom: 8,
  },
  loginInput: {
    height: 48,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE3DC",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: "#0F2A1D",
    marginBottom: 20,
  },
  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE3DC",
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 24,
  },
  passwordInput: {
    flex: 1,
    fontSize: 15,
    color: "#0F2A1D",
  },
  loginButton: {
    height: 48,
    backgroundColor: "#0B6E3D",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  createAccountRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },
  createAccountText: {
    fontSize: 14,
    color: "#6B7A70",
  },
  createAccountLink: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0B6E3D",
  },
  errorText: {
    color: "#C0392B",
    fontSize: 13,
    marginTop: -20,
    marginBottom: 24,
    marginLeft: 8,
  },
});
