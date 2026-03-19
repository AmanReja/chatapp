import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";

const AddCustomer = () => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [gstin, setGstin] = useState("");
  const [company, setCompany] = useState("");

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* Custom Fields */}
        <View style={styles.customCard}>
          <View>
            <Text style={styles.customTitle}>Add Custom Fields</Text>
            <Text style={styles.customSub}>
              Personalize to perfectly suit your style.
            </Text>
          </View>

          <Ionicons name="headset-outline" size={22} color="#4F46E5" />
        </View>

        {/* Basic Details */}
        <Text style={styles.sectionTitle}>Basic Details</Text>

        <View style={styles.card}>
          <TextInput
            placeholder="Name *"
            style={styles.input}
            value={name}
            onChangeText={setName}
          />

          {/* Phone */}
          <View style={styles.phoneRow}>
            <Text style={styles.flag}>🇮🇳</Text>
            <Text style={styles.countryCode}>IN +91</Text>

            <TextInput
              placeholder="Enter Phone Number"
              keyboardType="phone-pad"
              style={styles.phoneInput}
              value={phone}
              onChangeText={setPhone}
            />
          </View>

          <TextInput
            placeholder="Email"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
          />
        </View>

        {/* Company Details */}
        <Text style={styles.sectionTitle}>Company Details (Optional)</Text>

        <View style={styles.card}>
          
          {/* GST */}
          <View style={styles.gstRow}>
            <TextInput
              placeholder="GST Number"
              style={styles.gstInput}
              value={gstin}
              onChangeText={setGstin}
            />

            <TouchableOpacity style={styles.fetchBtn}>
              <Text style={styles.fetchText}>Fetch Details</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.gstHint}>
            Entering the GSTIN will automatically fetch the company details
          </Text>

          <TextInput
            placeholder="Company Name"
            style={styles.input}
            value={company}
            onChangeText={setCompany}
          />
        </View>

        {/* Billing Address */}
        <Text style={styles.sectionTitle}>Billing Address (Optional)</Text>

        <TouchableOpacity style={styles.addRow}>
          <Ionicons name="add-circle-outline" size={18} color="#555" />
          <Text style={styles.addText}> Billing Address</Text>
        </TouchableOpacity>

        {/* Shipping Address */}
        <Text style={styles.sectionTitle}>Shipping Address (Optional)</Text>

        <TouchableOpacity style={styles.addRow}>
          <Ionicons name="add-circle-outline" size={18} color="#555" />
          <Text style={styles.addText}> Shipping Address</Text>

          <Text style={styles.sameText}>Same as Billing?</Text>
        </TouchableOpacity>

      </ScrollView>

      {/* Bottom Button */}
      <TouchableOpacity style={styles.saveButton}>
        <Text style={styles.saveButtonText}>Add Customer</Text>
      </TouchableOpacity>

    </SafeAreaView>
  );
};

export default AddCustomer;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    padding: 16,
  },

  customCard: {
    backgroundColor: "#E8F0FF",
    padding: 16,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  customTitle: {
    fontWeight: "600",
    marginBottom: 4,
  },

  customSub: {
    fontSize: 12,
    color: "#666",
  },

  sectionTitle: {
    fontWeight: "600",
    marginBottom: 10,
    fontSize: 14,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },

  input: {
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },

  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 12,
  },

  flag: {
    fontSize: 18,
  },

  countryCode: {
    marginLeft: 6,
    marginRight: 10,
    color: "#333",
  },

  phoneInput: {
    flex: 1,
    paddingVertical: 12,
  },

  gstRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },

  gstInput: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    padding: 12,
    marginRight: 8,
  },

  fetchBtn: {
    backgroundColor: "#3B5BDB",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 6,
  },

  fetchText: {
    color: "#fff",
    fontWeight: "600",
  },

  gstHint: {
    fontSize: 11,
    color: "#888",
    marginBottom: 10,
  },

  addRow: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  addText: {
    marginLeft: 8,
    color: "#555",
  },

  sameText: {
    marginLeft: "auto",
    color: "#666",
    fontSize: 12,
  },

  saveButton: {
    backgroundColor: "#3B5BDB",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});