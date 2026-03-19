import React, {
  useState,
  useRef,
  useMemo,
  useCallback,
  useEffect,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
import Ionicons from "react-native-vector-icons/Ionicons";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import { useNavigation } from "@react-navigation/native";
import { useCreateInvoiceForm } from "../Contexts/CreateInvoiceFormContext";

const CreateInvoice = () => {

  const { form,
        setForm,
        payment,
        setPayment,
       
        postinvoice} =useCreateInvoiceForm()
  const navigation =useNavigation()
  const [exportInvoice, setExportInvoice] = useState(false);
  const [invoiceNo, setInvoiceNo] = useState("INV-2");
  const [date, setDate] = useState("02-03-2026");

  const [selectedItem, setSelectedItem] = useState(null);
  const [inputValue, setInputValue] = useState("");

  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ["1%", "40%"], []);

  useEffect(() => {
    const hideListener = Keyboard.addListener("keyboardDidHide", () => {
      bottomSheetRef.current?.collapse();
    });

    return () => {
      hideListener.remove();
    };
  }, []);

  const openSheet = useCallback((title) => {
    setSelectedItem(title);
    setInputValue("");
    bottomSheetRef.current?.expand();
  }, []);

  const closeSheet = () => {
    bottomSheetRef.current?.close();
  };

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop {...props} disappearsOnIndex={0} appearsOnIndex={1} />
    ),
    []
  );

  const renderItem = (title, icon, showChange = false) => (
    <TouchableOpacity style={styles.listItem} onPress={() => openSheet(title)}>
      <View style={styles.listLeft}>
        <FontAwesome5 name={icon} size={16} color="#555" />
        <Text style={styles.listText}>{title}</Text>
      </View>
      {showChange && <Text style={styles.changeText}>Change</Text>}
    </TouchableOpacity>
  );

  const renderSheetContent = () => {
    switch (selectedItem) {
      case "Select Dispatch Address":
        return (
          <>
            <Text style={styles.sheetLabel}>Dispatch Address</Text>
            <BottomSheetTextInput
              placeholder="Enter address"
              style={styles.sheetInput}
              value={inputValue}
              onChangeText={setInputValue}
              multiline
            />
          </>
        );

      case "Bank - UBI":
        return (
          <>
            <Text style={styles.sheetLabel}>Bank Name</Text>
            <BottomSheetTextInput
              placeholder="Enter bank name"
              style={styles.sheetInput}
              value={inputValue}
              onChangeText={setInputValue}
            />
          </>
        );

      case "Add Notes":
        return (
          <>
            <Text style={styles.sheetLabel}>Invoice Notes</Text>
            <BottomSheetTextInput
              placeholder="Enter notes"
              style={[styles.sheetInput, { height: 100 }]}
              multiline
              value={inputValue}
              onChangeText={setInputValue}
            />
          </>
        );

      default:
        return (
          <>
            <Text style={styles.sheetLabel}>{selectedItem}</Text>
            <BottomSheetTextInput
              placeholder={`Enter ${selectedItem}`}
              style={styles.sheetInput}
              value={inputValue}
              onChangeText={setInputValue}
            />
          </>
        );
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={["none"]}>
        <ScrollView showsVerticalScrollIndicator={false}>
          
          {/* Invoice Card */}
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Invoice #</Text>
              <TextInput
                value={invoiceNo}
                onChangeText={setInvoiceNo}
                style={styles.invoiceInput}
              />
              <Text style={styles.dateText}>{date}</Text>
            </View>

            <TouchableOpacity>
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>

          {/* Export Checkbox */}
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setExportInvoice(!exportInvoice)}
          >
            <View
              style={[styles.checkbox, exportInvoice && styles.checkboxActive]}
            />
            <Text style={styles.rowText}>Export Invoice/SEZ</Text>
          </TouchableOpacity>

          {/* Customer */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Customer</Text>
              <Ionicons
                name="information-circle-outline"
                size={16}
                color="#888"
              />
            </View>

            <TouchableOpacity onPress={()=>{navigation.navigate("SelectCustomer")}} style={styles.selectBox}>
              <Ionicons name="add-circle" size={20} color="#4F46E5" />
              <Text style={styles.selectText}>Select Customer</Text>
            </TouchableOpacity>
          </View>

          {/* Products */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Products</Text>
              <Ionicons
                name="information-circle-outline"
                size={16}
                color="#888"
              />
            </View>

            <TouchableOpacity style={styles.selectBox}>
              <Ionicons name="add-circle" size={20} color="#4F46E5" />
              <Text style={styles.selectText}>Select Products</Text>
            </TouchableOpacity>
          </View>

          {/* Custom Fields */}
          <View style={styles.customCard}>
            <View>
              <Text style={styles.customTitle}>Add Custom Fields</Text>
              <Text style={styles.customSub}>
                Personalize to perfectly suit your style.
              </Text>
            </View>

            <Ionicons name="headset-outline" size={20} color="#4F46E5" />
          </View>

          {/* Optional */}
          <View style={styles.optionalRow}>
            <Text style={styles.sectionTitle}>Optional</Text>

            <TouchableOpacity style={styles.additionalRow}>
              <Ionicons name="add-circle-outline" size={16} color="#555" />
              <Text style={styles.additionalText}> Additional Charges</Text>
            </TouchableOpacity>
          </View>

          {/* Optional List */}
          <View style={styles.listContainer}>
            {renderItem("Select Dispatch Address", "truck")}
            {renderItem("Bank - UBI", "university", true)}
            {renderItem("Select Signature", "edit")}
            {renderItem("Add Reference", "file-text")}
            {renderItem("Add Notes", "clipboard")}
            {renderItem("Add Terms", "file")}
            {renderItem("Add Extra Discount", "rupee-sign")}
            {renderItem("Delivery/Shipping Charges", "car")}
            {renderItem("Packaging Charges", "box")}
          </View>
        </ScrollView>

        {/* Bottom Sheet */}
        <BottomSheet
          ref={bottomSheetRef}
          index={-1}
          snapPoints={snapPoints}
          backdropComponent={renderBackdrop}
          enablePanDownToClose
          keyboardBehavior="fillParent"
          keyboardBlurBehavior="restore"
          android_keyboardInputMode="adjustResize"
          enableDynamicSizing={false}
        >
          <BottomSheetScrollView contentContainerStyle={{ padding: 20 }}>
            <Text style={styles.sheetTitle}>{selectedItem}</Text>

            {renderSheetContent()}

            <TouchableOpacity style={styles.saveButton} onPress={closeSheet}>
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </BottomSheetScrollView>
        </BottomSheet>
      </SafeAreaView>
    </View>
  );
};

export default CreateInvoice;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    padding: 16,
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },

  label: { fontSize: 12, color: "#666" },

  invoiceInput: {
    fontSize: 18,
    fontWeight: "600",
    paddingVertical: 4,
  },

  dateText: { color: "#888", fontSize: 13 },

  editText: { color: "#4F46E5", fontWeight: "600" },

  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 3,
  },

  checkboxActive: {
    backgroundColor: "#4F46E5",
  },

  rowText: {
    marginLeft: 10,
    fontSize: 15,
  },

  section: {
    marginBottom: 20,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginRight: 6,
  },

  selectBox: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
  },

  selectText: {
    marginLeft: 10,
    color: "#4F46E5",
    fontWeight: "500",
  },

  customCard: {
    backgroundColor: "#E8F0FF",
    padding: 16,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  customTitle: {
    fontWeight: "600",
    marginBottom: 2,
  },

  customSub: {
    fontSize: 12,
    color: "#555",
  },

  optionalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  additionalRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  additionalText: {
    color: "#555",
  },

  listContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
  },

  listItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 0.5,
    borderColor: "#eee",
  },

  listLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  listText: {
    marginLeft: 12,
    fontSize: 14,
    color: "#333",
  },

  changeText: {
    color: "#4F46E5",
    fontWeight: "500",
  },

  sheetTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 20,
  },

  sheetLabel: {
    fontSize: 14,
    marginBottom: 8,
    color: "#555",
  },

  sheetInput: {
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },

  saveButton: {
    backgroundColor: "#4F46E5",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },

  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});