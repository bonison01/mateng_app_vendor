import { supabase } from "@/lib/supabaseClient";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function OrderDetails() {
  const { id } = useLocalSearchParams();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    if (!id) return;

    let query = supabase.from("orders").select("*").eq("id", id);
    // fallback if it's not UUID but sl_no
    if (typeof id === "string" && id.length < 20) {
      query = supabase.from("orders").select("*").eq("sl_no", id);
    }

    const { data, error } = await query.single();
    if (error) console.error("Error loading order:", error.message);
    else setOrder(data);

    setLoading(false);
  };

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#14710F" />
      </View>
    );

  if (!order) return <Text>No order found.</Text>;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Order #{order.sl_no}</Text>

      <Text style={styles.label}>To:</Text>
      <Text style={styles.value}>{order.to_name}</Text>
      <Text style={styles.value}>{order.to_address}</Text>
      <Text style={styles.value}>{order.to_phone}</Text>

      <Text style={styles.label}>From:</Text>
      <Text style={styles.value}>{order.from_name}</Text>
      <Text style={styles.value}>{order.from_address}</Text>
      <Text style={styles.value}>{order.from_phone}</Text>

      <Text style={styles.label}>Vendor:</Text>
      <Text style={styles.value}>{order.vendor}</Text>

      <Text style={styles.label}>Mode:</Text>
      <Text style={styles.value}>{order.mode}</Text>

      <Text style={styles.label}>Status:</Text>
      <Text style={styles.value}>{order.status}</Text>

      <Text style={styles.label}>Team:</Text>
      <Text style={styles.value}>{order.team}</Text>

      <Text style={styles.label}>Amounts:</Text>
      <Text style={styles.value}>PB Amt: ₹{order.pb_amt}</Text>
      <Text style={styles.value}>DC Amt: ₹{order.dc_amt}</Text>

      <Text style={styles.label}>Created By:</Text>
      <Text style={styles.value}>{order.created_by}</Text>

      <Text style={styles.label}>Created:</Text>
      <Text style={styles.value}>
        {new Date(order.created_at).toLocaleString()}
      </Text>

      {order.note && (
        <>
          <Text style={styles.label}>Note:</Text>
          <Text style={styles.value}>{order.note}</Text>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, backgroundColor: "#fff", padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", color: "#14710F", marginBottom: 15 },
  label: { fontWeight: "bold", marginTop: 10, color: "#333" },
  value: { color: "#555" },
});
