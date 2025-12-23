import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Button, StyleSheet, Text, View } from "react-native";

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any | null>(null);
  const [vendor, setVendor] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.replace("/(auth)/login");
      return;
    }

    const user = session.user;
    setUser(user);

    const role = user.user_metadata?.role;

    // ✅ Fetch vendor info only if vendor
    if (role === "vendor") {
      const { data, error } = await supabase
        .from("vendors")
        .select("*")
        .ilike("name", `%${user.email.split("@")[0]}%`)
        .limit(1)
        .single();

      if (error) console.log("Vendor fetch error:", error.message);
      else setVendor(data);
    }

    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/(auth)/login");
  };

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#14710F" />
      </View>
    );

  if (!user) return null;

  // const role = user.user_metadata?.role;
  const role = user?.user_metadata?.role || "N/A";


  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>

      <Text style={styles.label}>Email:</Text>
      {/* <Text style={styles.value}>{user.email}</Text> */}
      <Text style={styles.value}>{user?.email ?? "Unknown"}</Text>


      <Text style={styles.label}>Role:</Text>
      <Text style={styles.value}>{role}</Text>

      {role === "vendor" && vendor && (
        <>
          <Text style={styles.label}>Vendor Name:</Text>
          <Text style={styles.value}>{vendor.name}</Text>

          <Text style={styles.label}>Phone:</Text>
          <Text style={styles.value}>{vendor.phone}</Text>

          <Text style={styles.label}>Address:</Text>
          <Text style={styles.value}>{vendor.address}</Text>

          <Text style={styles.label}>Vendor Number:</Text>
          <Text style={styles.value}>{vendor.vendor_number}</Text>
        </>
      )}

      <View style={{ marginTop: 20 }}>
        <Button title="Logout" color="#D32F2F" onPress={handleLogout} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, backgroundColor: "#fff", padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", color: "#14710F", marginBottom: 20 },
  label: { fontWeight: "bold", marginTop: 10, color: "#333" },
  value: { color: "#555" },
});
