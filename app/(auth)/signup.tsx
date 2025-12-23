import { supabase } from "@/lib/supabaseClient";
import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";

export default function SignupScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [role, setRole] = useState<"vendor" | "rider" | "">("");
  const router = useRouter();

  // Generate vendor number (V0001, V0002, ...)
  const generateVendorNumber = async () => {
    const { count, error } = await supabase
      .from("vendors")
      .select("*", { count: "exact", head: true });
    if (error) {
      console.error("Error generating vendor number:", error.message);
      return null;
    }
    const nextNumber = ((count || 0) + 1).toString().padStart(4, "0");
    return `V${nextNumber}`;
  };

  const handleSignup = async () => {
    if (!email || !password || !role) {
      Alert.alert("Missing fields", "Please fill all fields and choose a role");
      return;
    }

    // Step 1️⃣: Create user
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { role },
      },
    });

    if (error) {
      Alert.alert("Signup failed", error.message);
      return;
    }

    const user = data?.user;
    if (!user) {
      Alert.alert("Error", "User not created");
      return;
    }

    // Step 2️⃣: If vendor → add to vendors table
    if (role === "vendor") {
      const vendorNumber = await generateVendorNumber();

      const { error: vendorError } = await supabase.from("vendors").insert([
        {
          name,
          phone,
          address,
          vendor_number: vendorNumber,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]);

      if (vendorError) {
        console.error("❌ Error inserting vendor:", vendorError.message);
        Alert.alert("Error", "Failed to save vendor details: " + vendorError.message);
      } else {
        console.log("✅ Vendor record inserted successfully");
      }
    }

    Alert.alert("Signup successful!", "You can now log in.");
    router.replace("/(auth)/login");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account ✨</Text>

      <TextInput
        placeholder="Full Name"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />

      <TextInput
        placeholder="Phone"
        value={phone}
        onChangeText={setPhone}
        style={styles.input}
        keyboardType="phone-pad"
      />

      <TextInput
        placeholder="Address"
        value={address}
        onChangeText={setAddress}
        style={styles.input}
      />

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        secureTextEntry
      />

      <View style={styles.roleButtons}>
        <Button
          title={role === "vendor" ? "✓ Vendor" : "Vendor"}
          onPress={() => setRole("vendor")}
          color={role === "vendor" ? "#14710F" : "#ccc"}
        />
        <Button
          title={role === "rider" ? "✓ Rider" : "Rider"}
          onPress={() => setRole("rider")}
          color={role === "rider" ? "#14710F" : "#ccc"}
        />
      </View>

      <Button title="Sign Up" onPress={handleSignup} color="#14710F" />

      <Text style={styles.footer}>
        Already have an account?{" "}
        <Link href="/(auth)/login" style={{ color: "#14710F" }}>
          Log in
        </Link>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 26, fontWeight: "bold", color: "#14710F", textAlign: "center", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  footer: { marginTop: 15, textAlign: "center" },
  roleButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
});
