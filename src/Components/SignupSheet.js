import React, {
  useRef,
  useState,
  useMemo,
  useCallback,
  useEffect,
  use,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Keyboard,
  Animated,
  Pressable,
  Image,
  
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
import {signup ,login} from "../Redux/action"

// ─── Palette (shared with LoginSheet) ───────────────────────────────────────
const C = {
  green: "#22C55E",
  greenDark: "#16A34A",
  greenGlow: "rgba(34,197,94,0.18)",
  greenGlowStrong: "rgba(34,197,94,0.28)",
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
  error: "#EF4444",
  errorGlow: "rgba(239,68,68,0.12)",
};

// ─── Floating Label Input ────────────────────────────────────────────────────
const FloatingInput = ({
  label,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  autoCapitalize = "none",
  error,
}) => {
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

  const borderColor = error
    ? C.error
    : borderAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [C.border, C.borderFocus],
      });

  const labelTop = labelAnim.interpolate({ inputRange: [0, 1], outputRange: [14, -9] });
  const labelSize = labelAnim.interpolate({ inputRange: [0, 1], outputRange: [15, 11] });
  const labelColor = error
    ? C.error
    : labelAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [C.textMuted, C.green],
      });

  return (
    <View style={styles.inputGroup}>
      <Animated.View
        style={[
          styles.inputWrap,
          { borderColor },
          error && { backgroundColor: C.errorGlow },
        ]}
      >
        <Animated.Text
          style={[
            styles.floatLabel,
            {
              top: labelTop,
              fontSize: labelSize,
              color: labelColor,
              backgroundColor: error ? C.errorGlow : C.surface,
            },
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
          autoCapitalize={autoCapitalize}
          style={styles.inputField}
          selectionColor={C.green}
          placeholderTextColor="transparent"
          placeholder=" "
        />
      </Animated.View>
      {!!error && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
};

// ─── Avatar Preview ──────────────────────────────────────────────────────────
const AvatarPreview = ({ uri }) => {
  const [valid, setValid] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!uri) { setValid(false); return; }
    Image.getSize(
      uri,
      () => {
        setValid(true);
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
      },
      () => {
        setValid(false);
        fadeAnim.setValue(0);
      }
    );
  }, [uri]);

  if (!valid) return null;

  return (
    <Animated.View style={[styles.avatarWrap, { opacity: fadeAnim }]}>
      <Image source={{ uri }} style={styles.avatarImg} />
      <View style={styles.avatarBadge}>
        <Text style={styles.avatarBadgeText}>✓</Text>
      </View>
    </Animated.View>
  );
};

// ─── Signup Button ───────────────────────────────────────────────────────────
const SignupButton = ({ onPress, disabled, loading }) => {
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
            Create Account
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
};

// ─── Progress Steps ──────────────────────────────────────────────────────────
const ProgressDots = ({ total, current }) => (
  <View style={styles.dotsRow}>
    {Array.from({ length: total }).map((_, i) => (
      <Animated.View
        key={i}
        style={[
          styles.dot,
          i === current
            ? styles.dotActive
            : i < current
            ? styles.dotDone
            : styles.dotIdle,
        ]}
      />
    ))}
  </View>
);

// ─── Main Component ──────────────────────────────────────────────────────────
const SignupSheet = ({ issignuppopopen, setIssignuppopopen,isloginpopopen,setIsloginpopopen, navigation }) => {
  const dispatch = useDispatch();
  const bottomSheetRef = useRef(null);
  const scrollViewRef = useRef(null);
useEffect(() => {
  const hide = Keyboard.addListener("keyboardDidHide", () => {
    // keyboard is fully down — do something here
    bottomSheetRef.current?.snapToIndex(0);
  });

  return () => hide.remove();
}, []);

  const [load, setLoad] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [errors, setErrors] = useState({});

  const snapPoints = useMemo(() => ["85%"], []);

  // Which "step" the user is on (for progress indicator)
  const filledCount = [fullName, email, password, imageUrl].filter(Boolean).length;

  useEffect(() => {
    if (issignuppopopen) bottomSheetRef.current?.present();
    else bottomSheetRef.current?.dismiss();
  }, [issignuppopopen]);

  const handleSheetChanges = useCallback(
    (index) => {
      if (index === -1) {
        Keyboard.dismiss();
        setIssignuppopopen(false);
      }
    },
    [setIssignuppopopen]
  );

  // ── Validation ─────────────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!fullName.trim()) e.fullName = "Full name is required";
    if (!email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Enter a valid email";
    if (!password) e.password = "Password is required";
    else if (password.length < 6) e.password = "At least 6 characters";
    if (imageUrl && !/^https?:\/\/.+/.test(imageUrl))
      e.imageUrl = "Must be a valid URL (http/https)";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignup = () => {
    
    // if (!validate()) return;
  
    // Keyboard.dismiss();

    const userData = { 
      useremail: email,
      userpass: password,
      fullname: fullName,
      userimage: imageUrl,
      userimageid: `img_${Date.now()}`
     };
     dispatch(signup(userData, navigation,setLoad,setIssignuppopopen))
    


  };

  const isReady = fullName && email && password;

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
            {/* Avatar preview floats here if URL is valid */}
            <AvatarPreview uri={imageUrl} />

            {!imageUrl && (
              <View style={styles.iconBadge}>
                <Text style={styles.iconEmoji}>✨</Text>
              </View>
            )}

            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>
              Join the conversation — it only takes a minute
            </Text>

            <ProgressDots total={4} current={Math.min(filledCount, 3)} />
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Form */}
          <View style={styles.form}>
            {/* Row label */}
            <Text style={styles.sectionLabel}>YOUR DETAILS</Text>

            <FloatingInput
              label="Full name"
              value={fullName}
              onChangeText={(v) => { setFullName(v); setErrors((e) => ({ ...e, fullName: null })); }}
              autoCapitalize="words"
              error={errors.fullName}
            />

            <FloatingInput
              label="Email address"
              value={email}
              onChangeText={(v) => { setEmail(v); setErrors((e) => ({ ...e, email: null })); }}
              keyboardType="email-address"
              error={errors.email}
            />

            <FloatingInput
              label="Password"
              value={password}
              onChangeText={(v) => { setPassword(v); setErrors((e) => ({ ...e, password: null })); }}
              secureTextEntry
              error={errors.password}
            />

            {/* Optional section */}
            <View style={styles.optionalRow}>
              <View style={styles.optionalLine} />
              <Text style={styles.optionalText}>optional</Text>
              <View style={styles.optionalLine} />
            </View>

            <FloatingInput
              label="Profile image URL"
              value={imageUrl}
              onChangeText={(v) => { setImageUrl(v); setErrors((e) => ({ ...e, imageUrl: null })); }}
              keyboardType="url"
              error={errors.imageUrl}
            />

            {!imageUrl && (
              <Text style={styles.urlHint}>
                Paste a direct image link to set your avatar
              </Text>
            )}
          </View>

          {/* CTA */}
          <SignupButton
            onPress={handleSignup}
            disabled={!isReady}
            loading={load}
          />

          {/* Footer */}
          <TouchableOpacity
            style={styles.footerRow}
            onPress={() => {setIsloginpopopen(true); setIssignuppopopen(false)}}
          >
            <Text style={styles.footerText}>Already have an account? </Text>
            <Text style={styles.footerLink}>Sign in</Text>
          </TouchableOpacity>
        </BottomSheetScrollView>
      </BottomSheetView>
    </BottomSheetModal>
  );
};

export default SignupSheet;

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
    paddingBottom: 40,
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
  iconEmoji: { fontSize: 24 },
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
    marginBottom: 16,
  },

  // Avatar
  avatarWrap: {
    position: "relative",
    marginBottom: 14,
  },
  avatarImg: {
    width: 68,
    height: 68,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: C.green,
  },
  avatarBadge: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.green,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: C.surface,
  },
  avatarBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },

  // Progress dots
  dotsRow: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 20,
    backgroundColor: C.green,
  },
  dotDone: {
    width: 6,
    backgroundColor: C.greenDark,
    opacity: 0.5,
  },
  dotIdle: {
    width: 6,
    backgroundColor: C.border,
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginBottom: 20,
  },

  // Form
  form: { marginBottom: 20 },

  sectionLabel: {
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: C.textMuted,
    marginBottom: 14,
  },

  inputGroup: { marginBottom: 14 },

  inputWrap: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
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
  errorText: {
    fontSize: 11.5,
    color: C.error,
    marginTop: 5,
    marginLeft: 4,
    fontWeight: "500",
  },

  // Optional divider
  optionalRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    marginTop: 2,
    gap: 10,
  },
  optionalLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.border,
  },
  optionalText: {
    fontSize: 11,
    color: C.textMuted,
    fontWeight: "600",
    letterSpacing: 0.5,
  },

  urlHint: {
    fontSize: 11.5,
    color: C.textMuted,
    marginTop: -6,
    marginLeft: 4,
    lineHeight: 16,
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
  footerText: { fontSize: 13.5, color: C.textSecondary },
  footerLink: { fontSize: 13.5, color: C.green, fontWeight: "700" },
});