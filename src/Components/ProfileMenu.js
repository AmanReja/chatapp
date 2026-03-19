import React, {
  useRef,
  useMemo,
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Switch,
  Keyboard,
} from "react-native";

import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";

import { useSettings } from "../Contexts/Settings";
import { ScrollView } from "react-native-gesture-handler";

// ─── Theme Maps ───────────────────────────────────────────────────────────────
const THEME = {
  dark: {
    sheetBg:      "#111B21",
    surface:      "#111B21",
    card:         "#1F2C34",
    border:       "#2A3942",
    handle:       "#2A3942",
    textPrimary:  "#E9EDEF",
    textSecondary:"#8696A0",
    textMuted:    "#667781",
    iconBg:       "#1F2C34",
    divider:      "#1F2C34",
    danger:       "#EF4444",
    dangerBg:     "rgba(239,68,68,0.1)",
    switchTrack:  "#2A3942",
  },
  light: {
    sheetBg:      "#FFFFFF",
    surface:      "#FFFFFF",
    card:         "#F7F8FA",
    border:       "#E8EAF0",
    handle:       "#E8EAF0",
    textPrimary:  "#0A0A0A",
    textSecondary:"#6B7280",
    textMuted:    "#9CA3AF",
    iconBg:       "#F0F2F5",
    divider:      "#F0F2F5",
    danger:       "#EF4444",
    dangerBg:     "rgba(239,68,68,0.08)",
    switchTrack:  "#E8EAF0",
  },
};

const C = {
  green:       "#25D366",
  greenGlow:   "rgba(37,211,102,0.15)",
  greenDark:   "#16A34A",
};

// ─── Avatar ───────────────────────────────────────────────────────────────────
const ProfileAvatar = ({ user, theme }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 1800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,    duration: 1800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
    : "ME";

  return (
    <View style={avatar.wrap}>
      {/* Pulsing glow ring */}
      <Animated.View style={[avatar.glowRing, { transform: [{ scale: pulseAnim }] }]} />

      {/* Avatar circle */}
      <View style={avatar.circle}>
        <Text style={avatar.initials}>{initials}</Text>
      </View>

      {/* Online badge */}
      <View style={[avatar.onlineBadge, { borderColor: theme.sheetBg }]} />
    </View>
  );
};

// ─── Theme Toggle Card ────────────────────────────────────────────────────────
const ThemeToggle = ({ isDarkMode, onToggle, theme }) => {
  const slideAnim  = useRef(new Animated.Value(isDarkMode ? 1 : 0)).current;
  const scaleAnim  = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue:  isDarkMode ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isDarkMode]);

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.95, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1,    duration: 80, useNativeDriver: true }),
    ]).start();
    onToggle();
  };

  const trackColor = slideAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [theme.switchTrack, C.green],
  });

  const knobX = slideAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [2, 28],
  });

  const moonOpacity = slideAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] });
  const sunOpacity  = slideAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.3] });

  return (
    <Animated.View style={[toggle.card, { backgroundColor: theme.card, borderColor: theme.border, transform: [{ scale: scaleAnim }] }]}>
      {/* Sun side */}
      <View style={toggle.side}>
        <Animated.Text style={[toggle.icon, { opacity: sunOpacity }]}>☀️</Animated.Text>
        <Text style={[toggle.label, { color: !isDarkMode ? theme.textPrimary : theme.textMuted }]}>
          Light
        </Text>
      </View>

      {/* Custom Track */}
      <TouchableOpacity onPress={handlePress} activeOpacity={0.9}>
        <Animated.View style={[toggle.track, { backgroundColor: trackColor }]}>
          <Animated.View style={[toggle.knob, { transform: [{ translateX: knobX }] }]} />
        </Animated.View>
      </TouchableOpacity>

      {/* Moon side */}
      <View style={toggle.side}>
        <Animated.Text style={[toggle.icon, { opacity: moonOpacity }]}>🌙</Animated.Text>
        <Text style={[toggle.label, { color: isDarkMode ? theme.textPrimary : theme.textMuted }]}>
          Dark
        </Text>
      </View>
    </Animated.View>
  );
};

// ─── Menu Item ────────────────────────────────────────────────────────────────
const MenuItem = ({ icon, label, sublabel, onPress, theme, danger, rightElement, noBorder }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn  = () =>
    Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start();
  const handlePressOut = () =>
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 50 }).start();

  return (
    <>
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          style={[
            item.wrap,
            { backgroundColor: danger ? theme.dangerBg : "transparent" },
          ]}
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={1}
        >
          {/* Icon */}
          <View style={[item.iconWrap, { backgroundColor: danger ? theme.dangerBg : theme.iconBg }]}>
            <Text style={item.icon}>{icon}</Text>
          </View>

          {/* Text */}
          <View style={item.textWrap}>
            <Text style={[item.label, { color: danger ? theme.danger : theme.textPrimary }]}>
              {label}
            </Text>
            {!!sublabel && (
              <Text style={[item.sublabel, { color: theme.textMuted }]}>{sublabel}</Text>
            )}
          </View>

          {/* Right element or chevron */}
          {rightElement || (
            <Text style={[item.chevron, { color: theme.textMuted }]}>›</Text>
          )}
        </TouchableOpacity>
      </Animated.View>
      {!noBorder && <View style={[item.divider, { backgroundColor: theme.divider, marginLeft: 68 }]} />}
    </>
  );
};

// ─── Section Label ────────────────────────────────────────────────────────────
const SectionLabel = ({ label, theme }) => (
  <Text style={[sec.text, { color: theme.textMuted }]}>{label}</Text>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const ProfileMenu = ({ isopen, setIsopen, navigation }) => {
  const { settings, toggleDarkMode, toggleNotifications, logout } = useSettings();
  const theme     = settings.isDarkMode ? THEME.dark : THEME.light;
  const isDarkMode = settings.isDarkMode;

  const bottomSheetRef = useRef(null);
  const snapPoints     = useMemo(() => ["50%"], []);

  // Open / close
  useEffect(() => {
    if (isopen) bottomSheetRef.current?.present();
    else        bottomSheetRef.current?.dismiss();
  }, [isopen]);

  const handleSheetChanges = useCallback(
    (index) => { if (index === -1) setIsopen(false); },
    [setIsopen]
  );

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
        onPress={() => { Keyboard.dismiss(); setIsopen(false); }}
      />
    ),
    [setIsopen]
  );

  const handleLogout = () => {
    logout();
    setIsopen(false);
    navigation?.replace("GetStarted");
  };

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      enableDynamicSizing={false}
      index={0}
      snapPoints={snapPoints}
      enablePanDownToClose
      onChange={handleSheetChanges}
      backdropComponent={renderBackdrop}
    //   keyboardBehavior="interactive"
    //   keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize"
      backgroundStyle={{
        backgroundColor:      theme.sheetBg,
        borderTopLeftRadius:  28,
        borderTopRightRadius: 28,
        shadowColor:          "#000",
        shadowOffset:         { width: 0, height: -6 },
        shadowOpacity:        0.2,
        shadowRadius:         20,
        elevation:            20,
      }}
      handleComponent={() => (
        <View style={styles.handleWrap}>
          <View style={[styles.handle, { backgroundColor: theme.handle }]} />
        </View>
      )}
    >
      <BottomSheetView style={[styles.sheet, { backgroundColor: theme.sheetBg }]}>
        
        <BottomSheetScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={true}
        >

          {/* ── Profile Card ── */}
          <View style={[styles.profileCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <ProfileAvatar user={settings.user} theme={theme} />
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: theme.textPrimary }]}>
                {settings.user?.name || "Your Name"}
              </Text>
              <Text style={[styles.profileEmail, { color: theme.textSecondary }]}>
                {settings.user?.email || "your@email.com"}
              </Text>
              <View style={styles.onlineRow}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>Online</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.editBtn, { backgroundColor: C.greenGlow }]}
              onPress={() => { setIsopen(false); navigation?.navigate("EditProfile"); }}
            >
              <Text style={[styles.editIcon, { color: C.green }]}>✏️</Text>
            </TouchableOpacity>
          </View>

          {/* ── Theme Switcher ── */}
          <SectionLabel label="APPEARANCE" theme={theme} />
          <ThemeToggle
            isDarkMode={isDarkMode}
            onToggle={toggleDarkMode}
            theme={theme}
          />

          {/* ── Account ── */}
          <SectionLabel label="ACCOUNT" theme={theme} />
          <View style={[styles.menuGroup, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <MenuItem
              icon="👤"
              label="Edit Profile"
              sublabel="Name, bio, avatar"
              theme={theme}
              onPress={() => { setIsopen(false); navigation?.navigate("EditProfile"); }}
            />
            <MenuItem
              icon="🔒"
              label="Privacy"
              sublabel="Last seen, profile photo"
              theme={theme}
              onPress={() => {}}
            />
            <MenuItem
              icon="🔔"
              label="Notifications"
              sublabel={settings.notificationsEnabled ? "Enabled" : "Muted"}
              theme={theme}
              onPress={() => {}}
              rightElement={
                <Switch
                  value={settings.notificationsEnabled}
                  onValueChange={toggleNotifications}
                  trackColor={{ false: theme.switchTrack, true: C.green }}
                  thumbColor="#fff"
                  ios_backgroundColor={theme.switchTrack}
                />
              }
              noBorder
            />
          </View>

          {/* ── Preferences ── */}
          <SectionLabel label="PREFERENCES" theme={theme} />
          <View style={[styles.menuGroup, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <MenuItem
              icon="💾"
              label="Storage & Data"
              sublabel="Manage storage usage"
              theme={theme}
              onPress={() => {}}
            />
            <MenuItem
              icon="🌐"
              label="Language"
              sublabel="English"
              theme={theme}
              onPress={() => {}}
            />
            <MenuItem
              icon="🔑"
              label="Security"
              sublabel="Two-step verification"
              theme={theme}
              onPress={() => {}}
              noBorder
            />
          </View>

          {/* ── Support ── */}
          <SectionLabel label="SUPPORT" theme={theme} />
          <View style={[styles.menuGroup, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <MenuItem
              icon="❓"
              label="Help Center"
              theme={theme}
              onPress={() => {}}
            />
            <MenuItem
              icon="⭐"
              label="Rate the App"
              theme={theme}
              onPress={() => {}}
              noBorder
            />
          </View>

          {/* ── Logout ── */}
          <View style={[styles.menuGroup, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <MenuItem
              icon="🚪"
              label="Log Out"
              theme={theme}
              danger
              onPress={handleLogout}
              noBorder
            />
          </View>

          {/* Version */}
          <Text style={[styles.version, { color: theme.textMuted }]}>
            ChatApp v1.0.0
          </Text>

        </BottomSheetScrollView>
      </BottomSheetView>
    </BottomSheetModal>
    
  );
};

export default ProfileMenu;

// ─── Avatar Styles ────────────────────────────────────────────────────────────
const avatar = StyleSheet.create({
  wrap: {
    position:        "relative",
    alignItems:      "center",
    justifyContent:  "center",
  },
  glowRing: {
    position:     "absolute",
    width:        76,
    height:       76,
    borderRadius: 38,
    backgroundColor: C.greenGlow,
  },
  circle: {
    width:          64,
    height:         64,
    borderRadius:   32,
    backgroundColor:"#005C4B",
    alignItems:     "center",
    justifyContent: "center",
    borderWidth:    2.5,
    borderColor:    C.green,
  },
  initials: {
    fontSize:   22,
    fontWeight: "800",
    color:      "#fff",
  },
  onlineBadge: {
    position:        "absolute",
    bottom:          2,
    right:           2,
    width:           16,
    height:          16,
    borderRadius:    8,
    backgroundColor: C.green,
    borderWidth:     2.5,
  },
});

// ─── Theme Toggle Styles ──────────────────────────────────────────────────────
const toggle = StyleSheet.create({
  card: {
    flexDirection:  "row",
    alignItems:     "center",
    justifyContent: "center",
    gap:            20,
    borderRadius:   16,
    borderWidth:    1.5,
    paddingVertical:   16,
    paddingHorizontal: 20,
    marginBottom:   20,
  },
  side: {
    alignItems: "center",
    gap:        5,
    width:      52,
  },
  icon:  { fontSize: 24 },
  label: { fontSize: 12, fontWeight: "600", letterSpacing: 0.3 },
  track: {
    width:        58,
    height:       30,
    borderRadius: 15,
    justifyContent: "center",
    paddingHorizontal: 0,
  },
  knob: {
    width:           26,
    height:          26,
    borderRadius:    13,
    backgroundColor: "#FFFFFF",
    shadowColor:     "#000",
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.25,
    shadowRadius:    4,
    elevation:       4,
  },
});

// ─── Menu Item Styles ─────────────────────────────────────────────────────────
const item = StyleSheet.create({
  wrap: {
    flexDirection:  "row",
    alignItems:     "center",
    paddingHorizontal: 16,
    paddingVertical:   13,
    gap: 14,
  },
  iconWrap: {
    width:          40,
    height:         40,
    borderRadius:   12,
    alignItems:     "center",
    justifyContent: "center",
  },
  icon:    { fontSize: 18 },
  textWrap:{ flex: 1 },
  label:   { fontSize: 15, fontWeight: "600" },
  sublabel:{ fontSize: 12, marginTop: 1 },
  chevron: { fontSize: 22, fontWeight: "300" },
  divider: { height: 1 },
});

// ─── Section Label Styles ─────────────────────────────────────────────────────
const sec = StyleSheet.create({
  text: {
    fontSize:      11,
    fontWeight:    "700",
    letterSpacing: 1.2,
    marginBottom:  8,
    marginLeft:    4,
  },
});

// ─── Main Styles ──────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  handleWrap: {
    alignItems:     "center",
    paddingTop:     12,
    paddingBottom:  4,
  },
  handle: {
    width:        36,
    height:       4,
    borderRadius: 2,
  },
  sheet: {
    flex: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius:28,
  },
  scrollContent: {
    paddingHorizontal: 16,
  paddingBottom: 40,
  },

  // Profile card
  profileCard: {
    flexDirection:  "row",
    alignItems:     "center",
    borderRadius:   20,
    borderWidth:    1.5,
    padding:        16,
    gap:            14,
    marginBottom:   20,
  },
  profileInfo: { flex: 1 },
  profileName: {
    fontSize:      17,
    fontWeight:    "800",
    letterSpacing: -0.3,
    marginBottom:  3,
  },
  profileEmail: {
    fontSize:     13,
    marginBottom: 5,
  },
  onlineRow: {
    flexDirection: "row",
    alignItems:    "center",
    gap:           5,
  },
  onlineDot: {
    width:           8,
    height:          8,
    borderRadius:    4,
    backgroundColor: C.green,
  },
  onlineText: {
    fontSize:   12,
    color:      C.green,
    fontWeight: "600",
  },
  editBtn: {
    width:          38,
    height:         38,
    borderRadius:   12,
    alignItems:     "center",
    justifyContent: "center",
  },
  editIcon: { fontSize: 16 },

  // Menu groups
  menuGroup: {
    borderRadius:  16,
    borderWidth:   1.5,
    overflow:      "hidden",
    marginBottom:  20,
  },

  version: {
    textAlign:  "center",
    fontSize:   12,
    marginTop:  8,
    letterSpacing: 0.3,
  },
});