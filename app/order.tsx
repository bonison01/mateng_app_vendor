import React, { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";
import { supabase } from "../lib/supabaseClient";

export default function OrderScreen() {
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [distance, setDistance] = useState<number | null>(null);
  const [price, setPrice] = useState<number | null>(null);

  const calculateFare = () => {
    const fakeDistance = Math.floor(Math.random() * 10) + 1;
    const ratePerKm = 10;
    const total = fakeDistance * ratePerKm;

    setDistance(fakeDistance);
    setPrice(total);
  };

  const submitOrder = async () => {
    if (!pickup || !drop) return;
    const { error } = await supabase.from("orders").insert([
      { pickup_location: pickup, drop_location: drop, distance_km: distance, price },
    ]);
    if (!error) alert("Order Submitted!");
    else alert("Error: " + error.message);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Book a Delivery</Text>

      <TextInput
        style={styles.input}
        placeholder="Pickup Location"
        value={pickup}
        onChangeText={setPickup}
      />

      <TextInput
        style={styles.input}
        placeholder="Drop Location"
        value={drop}
        onChangeText={setDrop}
      />

      <Button title="Calculate Fare" onPress={calculateFare} />

      {distance && (
        <Text style={styles.result}>
          Distance: {distance} km | Price: ₹{price}
        </Text>
      )}

      <Button title="Submit Order" onPress={submitOrder} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 10, backgroundColor: "#fff" },
  heading: { fontSize: 22, fontWeight: "bold", marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 8,
  },
  result: { marginVertical: 10, fontWeight: "bold" },
});
