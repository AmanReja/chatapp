import React, {
  useRef,
  useState,
  useMemo,
  useCallback,
  useEffect,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Keyboard,
  Animated,
  Pressable,
} from "react-native";
import { LoaderKitView } from "react-native-loader-kit";
import { useDispatch } from "react-redux";

import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  BottomSheetTextInput,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { login } from "../Redux/action";

import { useSettings } from "../Contexts/Settings";

// ─── Palette ────────────────────────────────────────────────────────────────
const C = {
  green: "#22C55E",
  greenDark: "#16A34A",
  greenGlow: "rgba(34,197,94,0.18)",
  black: "#0A0A0A",
  surface: "#FFFFFF",
  surfaceAlt: "#F7F8FA",
  border: "#E8EAF0",
  borderFocus: "#22C55E",
  textPrimary: "#0A0A0A",
  textSecondary: "#6B7280",
  textMuted: "#9CA3AF",
  disabled: "#D1D5DB",
  disabledText: "#9CA3AF",
  shadow: "rgba(0,0,0,0.08)",
};

// ─── Animated Input ──────────────────────────────────────────────────────────
const FloatingInput = ({ label, value, onChangeText, secureTextEntry, keyboardType }) => {
  const [focused, setFocused] = useState(false);
  const borderAnim = useRef(new Animated.Value(0)).current;
  const labelAnim = useRef(new Animated.Value(value ? 1 : 0)).current;

  const handleFocus = () => {
    setFocused(true);
    Animated.parallel([
      Animated.timing(borderAnim, { toValue: 1, duration: 200, useNativeDriver: false }),
      Animated.timing(labelAnim, { toValue: 1, duration: 180, useNativeDriver: false }),
    ]).start();
  };

  const handleBlur = () => {
    setFocused(false);
    Animated.timing(borderAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start();
    if (!value) {
      Animated.timing(labelAnim, { toValue: 0, duration: 180, useNativeDriver: false }).start();
    }
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [C.border, C.borderFocus],
  });

  const labelTop = labelAnim.interpolate({ inputRange: [0, 1], outputRange: [14, -9] });
  const labelSize = labelAnim.interpolate({ inputRange: [0, 1], outputRange: [15, 11] });
  const labelColor = labelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [C.textMuted, C.green],
  });
  const labelBg = focused || value ? C.surface : "transparent";

  return (
    <Animated.View style={[styles.inputWrap, { borderColor }]}>
      <Animated.Text
        style={[
          styles.floatLabel,
          { top: labelTop, fontSize: labelSize, color: labelColor, backgroundColor: labelBg },
        ]}
      >
        {label}
      </Animated.Text>
      <BottomSheetTextInput
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        onFocus={handleFocus}
        onBlur={handleBlur}
        style={styles.inputField}
        selectionColor={C.green}
        placeholderTextColor="transparent"
        placeholder=" "
        autoCapitalize="none"
      />
    </Animated.View>
  );
};

// ─── Login Button ────────────────────────────────────────────────────────────
const LoginButton = ({ onPress, disabled, loading }) => {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () =>
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 30 }).start();
  const handlePressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30 }).start();

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      disabled={disabled}
    >
      <Animated.View
        style={[
          styles.button,
          { transform: [{ scale }] },
          disabled ? styles.buttonDisabled : styles.buttonActive,
        ]}
      >
        {loading ? (
          <LoaderKitView style={{ width: 26, height: 26 }} name="BallClipRotate" color="#fff" />
        ) : (
          <Text style={[styles.buttonText, disabled && { color: C.disabledText }]}>
            Continue
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────
const LoginSheet = ({ isloginpopopen, setIsloginpopopen,issignuppopopen, setIssignuppopopen, navigation }) => {
  const { settings,setSettings } = useSettings();
  const theme = settings.isDarkMode ? "dark" : "light";
  const dispatch = useDispatch();
  const bottomSheetRef = useRef(null);
  const scrollViewRef = useRef(null);

  const [load, setLoad] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const snapPoints = useMemo(() => ["55%"], []);

  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", () => {});
    const hide = Keyboard.addListener("keyboardDidHide", () => {});
    return () => { show.remove(); hide.remove(); };
  }, []);

  useEffect(() => {
    if (isloginpopopen) bottomSheetRef.current?.present();
    else bottomSheetRef.current?.dismiss();
  }, [isloginpopopen]);

  const handleSheetChanges = useCallback((index) => {
    if (index === -1) { Keyboard.dismiss(); setIsloginpopopen(false); }
  }, [setIsloginpopopen]);

  const handleLogin = () => {
  const userdata = { 
    useremail: email,
      userpass: password };
      dispatch(login(userdata, navigation, setLoad, setIsloginpopopen));
  };

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
        onPress={() => Keyboard.dismiss()}
      />
    ),
    []
  );

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      index={0}
      snapPoints={snapPoints}
      enablePanDownToClose={true}
      onChange={handleSheetChanges}
      backdropComponent={renderBackdrop}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      backgroundStyle={styles.sheetBg}
      handleComponent={() => (
        <View style={styles.handleWrap}>
          <View style={styles.handle} />
        </View>
      )}
    >
      <BottomSheetView style={styles.sheetView}>
        <BottomSheetScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconBadge}>
              <Text style={styles.iconEmoji}>💬</Text>
            </View>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Sign in to pick up where you left off</Text>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Inputs */}
          <View style={styles.form}>
            <FloatingInput
              label="Email address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
            <FloatingInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {/* Forgot */}
            <TouchableOpacity style={styles.forgotRow}>
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>
          </View>

          {/* CTA */}
          <LoginButton
            onPress={handleLogin}
            disabled={!email || !password}
            loading={load}
          />

          {/* Footer */}
          <TouchableOpacity
            style={styles.footerRow}
            onPress={() => {setIsloginpopopen(false); setIssignuppopopen(true);}}
          >
            <Text style={styles.footerText}>New here? </Text>
            <Text style={styles.footerLink}>Create an account</Text>
          </TouchableOpacity>
        </BottomSheetScrollView>
      </BottomSheetView>
    </BottomSheetModal>
  );
};

export default LoginSheet;

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Sheet
  sheetBg: {
    backgroundColor: C.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: C.black,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 20,
  },
  sheetView: {
    flex: 1,
    backgroundColor: C.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 36,
  },

  // Handle
  handleWrap: {
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 4,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.border,
  },

  // Header
  header: {
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 20,
  },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: C.greenGlow,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  iconEmoji: {
    fontSize: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: C.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13.5,
    color: C.textSecondary,
    textAlign: "center",
    lineHeight: 19,
    maxWidth: 240,
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginBottom: 24,
  },

  // Form
  form: {
    marginBottom: 20,
  },
  inputWrap: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 14,
    height: 54,
    justifyContent: "center",
    backgroundColor: C.surface,
    position: "relative",
  },
  floatLabel: {
    position: "absolute",
    left: 13,
    paddingHorizontal: 3,
    fontWeight: "500",
    zIndex: 10,
  },
  inputField: {
    fontSize: 15,
    color: C.textPrimary,
    height: 52,
    paddingTop: 8,
  },
  forgotRow: {
    alignSelf: "flex-end",
    marginTop: 2,
  },
  forgotText: {
    fontSize: 13,
    color: C.green,
    fontWeight: "600",
  },

  // Button
  button: {
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonActive: {
    backgroundColor: C.green,
    shadowColor: C.green,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonDisabled: {
    backgroundColor: C.surfaceAlt,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  buttonText: {
    color: C.surface,
    fontSize: 15.5,
    fontWeight: "700",
    letterSpacing: 0.2,
  },

  // Footer
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
  },
  footerText: {
    fontSize: 13.5,
    color: C.textSecondary,
  },
  footerLink: {
    fontSize: 13.5,
    color: C.green,
    fontWeight: "700",
  },
});