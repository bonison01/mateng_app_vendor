import { supabase } from "@/lib/supabaseClient";
import { Link, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Button, Image, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any | null>(null);

  useEffect(() => {
    // ✅ Check session when Home screen mounts
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.replace("/(auth)/login"); // Redirect to login if not logged in
      } else {
        setSession(session);
      }
      setLoading(false);
    });

    // ✅ Listen for logout/login events
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/(auth)/login");
      else setSession(session);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#14710F" />
      </View>
    );
  }

  // ✅ Only render content if logged in
  if (!session) return null;

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <Image
          source={require("@/assets/images/partial-react-logo.png")}
          style={styles.logo}
        />
        <Text style={styles.title}>Justmateng Pickup & Drop</Text>
        <Text style={styles.subtitle}>
          Book your pickup and drop easily within minutes 🚀
        </Text>
      </View>

      {/* Navigation Buttons */}
      <View style={styles.buttons}>
        <Link href="/order" asChild>
          <Button title="📦 Book a Delivery" color="#14710F" />
        </Link>

        <View style={{ height: 10 }} />

        <Link href="/(tabs)/map" asChild>
          <Button title="🗺️ View Map" color="#14710F" />
        </Link>

        <View style={{ height: 20 }} />

        <Button
          title="🚪 Logout"
          color="#D32F2F"
          onPress={async () => {
            await supabase.auth.signOut();
            router.replace("/(auth)/login");
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "#F9F9F9",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  logo: {
    height: 120,
    width: 120,
    marginBottom: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#14710F",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#555",
    marginTop: 5,
  },
  buttons: {
    width: "100%",
  },
});
