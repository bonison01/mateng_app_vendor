import { supabase } from "@/lib/supabaseClient";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Button,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

interface Order {
  id?: string;
  sl_no?: string;
  to_name?: string;
  to_address?: string;
  vendor_number?: string;
  mode?: string;
  pb_amt?: number;
  dc_amt?: number;
  tsb?: number;
  status?: string;
  created_at?: string;
}

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [vendorNumber, setVendorNumber] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // 📅 Default From and To date → today
  const today = new Date();
  const [fromDate, setFromDate] = useState<Date>(today);
  const [toDate, setToDate] = useState<Date>(today);
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  const router = useRouter();

  // 🧠 Initial data load
  useEffect(() => {
    fetchVendorAndOrders();
  }, []);

  // ⚡ Apply filters whenever something changes
  useEffect(() => {
    applyFilters();
  }, [orders, searchQuery, fromDate, toDate]);

  // 🧩 Fetch vendor & orders
  const fetchVendorAndOrders = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) return;

      const role = user.user_metadata?.role;

      if (role === "vendor") {
        const { data: vendorData, error: vendorError } = await supabase
          .from("vendors")
          .select("vendor_number")
          .ilike("name", `%${user?.email?.split("@")[0] || ""}%`)
          .limit(1)
          .single();

        if (vendorError) {
          console.error("❌ Vendor lookup error:", vendorError.message);
        } else {
          setVendorNumber(vendorData.vendor_number);
          await fetchAllOrders(vendorData.vendor_number);
        }
      } else {
        await fetchAllOrders(null);
      }
    } catch (err) {
      console.error("🚨 Unexpected error:", err);
    } finally {
      setLoading(false);
    }
  };

  // 📦 Fetch all orders for vendor
  const fetchAllOrders = async (vendorNumber?: string | null) => {
    try {
      let query = supabase.from("orders").select("*").order("created_at", { ascending: false });
      if (vendorNumber) query = query.eq("vendor_number", vendorNumber);

      const { data, error } = await query;
      if (error) {
        console.error("❌ Orders fetch error:", error.message);
        return;
      }

      setOrders(data || []);
      setFilteredOrders(data || []);
    } catch (err) {
      console.error("🚨 Fetch orders failed:", err);
    }
  };

  // 🧮 Apply local filters: by search + date
  const applyFilters = () => {
    const fromTime = new Date(fromDate).setHours(0, 0, 0, 0);
    const toTime = new Date(toDate).setHours(23, 59, 59, 999);

    let filtered = orders.filter((o) => {
      const orderTime = o.created_at ? new Date(o.created_at).getTime() : 0;
      const withinRange = orderTime >= fromTime && orderTime <= toTime;

      const matchesSearch =
        o.to_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.to_address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.sl_no?.toLowerCase().includes(searchQuery.toLowerCase());

      return withinRange && matchesSearch;
    });

    setFilteredOrders(filtered);
  };

  // 💰 Calculate total TSB for delivered orders in the filtered list
  const totalTsb = useMemo(() => {
    const deliveredOrders = filteredOrders.filter(
      (o) => o.status?.toLowerCase() === "delivered"
    );
    return deliveredOrders.reduce((sum, o) => sum + (o.tsb || 0), 0);
  }, [filteredOrders]);

  // 📊 Quick Stats
  const stats = useMemo(() => {
    const delivered = filteredOrders.filter(
      (o) => o.status?.toLowerCase() === "delivered"
    ).length;
    const pending = filteredOrders.filter(
      (o) => o.status?.toLowerCase() === "pending"
    ).length;
    const cancelled = filteredOrders.filter(
      (o) => o.status?.toLowerCase() === "cancelled"
    ).length;
    return { delivered, pending, cancelled };
  }, [filteredOrders]);

  // 📅 Date Picker handlers
  const onChangeFromDate = (event: any, selected?: Date) => {
    setShowFromPicker(false);
    if (selected) setFromDate(selected);
  };
  const onChangeToDate = (event: any, selected?: Date) => {
    setShowToPicker(false);
    if (selected) setToDate(selected);
  };

  if (loading)
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#14710F" />
      </View>
    );

  return (
    <View style={styles.container}>
      {/* 📊 Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statTitle}>Pending</Text>
          <Text style={[styles.statValue, { color: "#ff9800" }]}>{stats.pending}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statTitle}>Delivered</Text>
          <Text style={[styles.statValue, { color: "green" }]}>{stats.delivered}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statTitle}>Cancelled</Text>
          <Text style={[styles.statValue, { color: "red" }]}>{stats.cancelled}</Text>
        </View>
      </View>

      {/* 🔍 Search */}
      <TextInput
        placeholder="Search by name, address, or #ID..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        style={styles.searchInput}
      />

      {/* 📅 Date Range */}
      <View style={styles.dateRow}>
        <View style={styles.dateColumn}>
          <Text style={styles.label}>From:</Text>
          <Button
            title={fromDate.toISOString().split("T")[0]}
            color="#14710F"
            onPress={() => setShowFromPicker(true)}
          />
          {showFromPicker && (
            <DateTimePicker
              value={fromDate}
              mode="date"
              display="default"
              onChange={onChangeFromDate}
            />
          )}
        </View>

        <View style={styles.dateColumn}>
          <Text style={styles.label}>To:</Text>
          <Button
            title={toDate.toISOString().split("T")[0]}
            color="#14710F"
            onPress={() => setShowToPicker(true)}
          />
          {showToPicker && (
            <DateTimePicker
              value={toDate}
              mode="date"
              display="default"
              onChange={onChangeToDate}
            />
          )}
        </View>
      </View>

      {/* 💰 Total TSB */}
      <Text style={styles.total}>
        Total TSB (Delivered): ₹{totalTsb.toLocaleString()}
      </Text>

      {/* 📦 Orders */}
      {filteredOrders.length === 0 ? (
        <View style={styles.loader}>
          <Text style={{ color: "#555" }}>No orders found for this date range.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item, index) => item.id || item.sl_no || index.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push(`/order-details?id=${item.id || item.sl_no}`)}
            >
              <View style={styles.row}>
                <Text style={styles.bold}>#{item.sl_no || "N/A"}</Text>
                <Text
                  style={[
                    styles.status,
                    item.status?.toLowerCase() === "delivered" && styles.delivered,
                    item.status?.toLowerCase() === "cancelled" && styles.cancelled,
                    item.status?.toLowerCase() === "pending" && styles.pending,
                  ]}
                >
                  {item.status || "pending"}
                </Text>
              </View>
              <Text style={styles.to}>To: {item.to_name || "Unknown"}</Text>
              <Text style={styles.address}>{item.to_address}</Text>
              <Text style={styles.mode}>Mode: {item.mode || "N/A"}</Text>
              <Text style={styles.amount}>
                ₹{(item.pb_amt || 0) + (item.dc_amt || 0)} |{" "}
                {item.created_at
                  ? new Date(item.created_at).toLocaleDateString()
                  : ""}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, backgroundColor: "#fff", padding: 15 },
  statsContainer: { flexDirection: "row", justifyContent: "space-around", marginBottom: 15 },
  statBox: { alignItems: "center" },
  statTitle: { fontSize: 14, color: "#555" },
  statValue: { fontSize: 18, fontWeight: "bold" },
  searchInput: {
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    marginBottom: 10,
  },
  dateRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  dateColumn: { flex: 1, alignItems: "center" },
  label: { fontWeight: "600", marginBottom: 4 },
  total: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#14710F",
    marginBottom: 10,
    textAlign: "center",
  },
  card: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    backgroundColor: "#F9F9F9",
  },
  row: { flexDirection: "row", justifyContent: "space-between" },
  bold: { fontWeight: "bold", color: "#000" },
  status: { textTransform: "capitalize", fontWeight: "600" },
  delivered: { color: "green" },
  cancelled: { color: "red" },
  pending: { color: "#ff9800" },
  to: { marginTop: 5, fontWeight: "600", color: "#333" },
  address: { fontSize: 13, color: "#666", marginBottom: 5 },
  mode: { fontSize: 14, color: "#14710F", fontWeight: "500" },
  amount: { marginTop: 5, fontSize: 14, fontWeight: "bold", color: "#000" },
});
