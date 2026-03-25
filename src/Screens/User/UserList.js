import React, { useState, useRef, useCallback, useMemo, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Animated,
  Image,
  StatusBar,
  SectionList,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSettings } from "../../Contexts/Settings";
import ProfileMenu from "./../../Components/ProfileMenu";
import { getUsers,loggedinUser } from "../../Redux/action";
import { useDispatch, useSelector } from "react-redux";
import { connectSocket } from "../../hooks/useSocket";

// ─── Theme Maps ───────────────────────────────────────────────────────────────
const THEME = {
  dark: {
    bg:            "#0B141A",
    surface:       "#111B21",
    card:          "#1F2C34",
    border:        "#2A3942",
    textPrimary:   "#E9EDEF",
    textSecondary: "#8696A0",
    textMuted:     "#667781",
    inputBg:       "#1F2C34",
    inputText:     "#E9EDEF",
    iconColor:     "#8696A0",
    tabActive:     "#25D366",
    tabInactive:   "#8696A0",
    divider:       "#1F2C34",
    storyRing:     "#25D366",
    unreadBg:      "#25D366",
    unreadText:    "#111B21",
    pinIcon:       "#8696A0",
    muteIcon:      "#8696A0",
  },
  light: {
    bg:            "#F0F2F5",
    surface:       "#FFFFFF",
    card:          "#FFFFFF",
    border:        "#E9EDEF",
    textPrimary:   "#111B21",
    textSecondary: "#667781",
    textMuted:     "#8696A0",
    inputBg:       "#F0F2F5",
    inputText:     "#111B21",
    iconColor:     "#54656F",
    tabActive:     "#00A884",
    tabInactive:   "#8696A0",
    divider:       "#F0F2F5",
    storyRing:     "#00A884",
    unreadBg:      "#25D366",
    unreadText:    "#FFFFFF",
    pinIcon:       "#8696A0",
    muteIcon:      "#8696A0",
  },
};

const C = { green: "#25D366" };

// ─── Avatar helpers ───────────────────────────────────────────────────────────
const AVATAR_COLORS = [
  "#E53935", "#8E24AA", "#1565C0", "#2E7D32",
  "#F57C00", "#00838F", "#AD1457", "#558B2F",
  "#E64A19", "#37474F",
];

const getAvatarColor = (name = "") => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const getInitials = (name = "") => {
  const parts = name.trim().split(" ");
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

// ─── Normalize API user → UI shape ───────────────────────────────────────────
const normalizeUser = (apiUser) => ({
  id:          String(apiUser.id),
  name:        apiUser.fullname    ?? "Unknown",
  lastMessage: apiUser.lastMessage ?? "",
  time:        apiUser.updatedAt
                 ? new Date(apiUser.updatedAt).toLocaleDateString("en-US", { weekday: "short" })
                 : "",
  unread:      apiUser.unread   ?? 0,
  online:      apiUser.online   ?? false,
  hasStory:    apiUser.hasStory ?? false,
  pinned:      apiUser.pinned   ?? false,
  muted:       apiUser.muted    ?? false,
  isGroup:     false,
  avatar:      apiUser.userimage ?? null,
  email:       apiUser.useremail ?? "",
  initials:    getInitials(apiUser.fullname ?? "?"),
  color:       getAvatarColor(apiUser.fullname ?? ""),
});

// ─── Avatar ───────────────────────────────────────────────────────────────────
const Avatar = ({ user, size = 50, theme, showStoryRing }) => {
  const ringSize  = size + 6;
  const ringStyle = showStoryRing && user.hasStory
    ? { width: ringSize, height: ringSize, borderRadius: ringSize / 2, borderWidth: 2.5, borderColor: theme.storyRing, alignItems: "center", justifyContent: "center" }
    : { width: ringSize, height: ringSize, alignItems: "center", justifyContent: "center" };

  return (
    <View style={ringStyle}>
      <View style={{
        width: size, height: size, borderRadius: size / 2,
        backgroundColor: user.color, alignItems: "center",
        justifyContent: "center", overflow: "hidden",
      }}>
        {user.avatar ? (
          <Image source={{ uri: user.avatar }} style={{ width: size, height: size }} />
        ) : (
          <Text style={{ fontSize: size * 0.36, fontWeight: "700", color: "#fff" }}>
            {user.initials}
          </Text>
        )}
      </View>

      {user.online && !user.isGroup && (
        <View style={{
          position: "absolute",
          bottom: showStoryRing && user.hasStory ? 2 : 0,
          right:  showStoryRing && user.hasStory ? 2 : 0,
          width: 13, height: 13, borderRadius: 7,
          backgroundColor: "#25D366", borderWidth: 2, borderColor: theme.surface,
        }} />
      )}
    </View>
  );
};

// ─── Story Row ────────────────────────────────────────────────────────────────
const StoryRow = ({ users, theme }) => {
  const storyUsers = users.filter((u) => u.hasStory);
  if (storyUsers.length === 0) return null;

  return (
    <View style={[story.wrap, { backgroundColor: theme.surface, borderBottomColor: theme.divider }]}>
      <FlatList
        data={storyUsers}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(u) => u.id}
        contentContainerStyle={story.list}
        renderItem={({ item }) => (
          <TouchableOpacity style={story.item} activeOpacity={0.7}>
            <Avatar user={item} size={52} theme={theme} showStoryRing />
            <Text style={[story.name, { color: theme.textSecondary }]} numberOfLines={1}>
              {item.name.split(" ")[0]}
            </Text>
          </TouchableOpacity>
        )}
        ListHeaderComponent={() => (
          <TouchableOpacity style={story.item} activeOpacity={0.7}>
            <View style={[story.addBtn, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
              <Text style={[story.addIcon, { color: theme.tabActive }]}>+</Text>
            </View>
            <Text style={[story.name, { color: theme.textSecondary }]}>My Status</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

// ─── Search Bar ───────────────────────────────────────────────────────────────
const SearchBar = ({ value, onChangeText, theme }) => {
  const focusAnim = useRef(new Animated.Value(0)).current;

  const handleFocus = () =>
    Animated.timing(focusAnim, { toValue: 1, duration: 200, useNativeDriver: false }).start();
  const handleBlur = () =>
    Animated.timing(focusAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start();

  const borderColor = focusAnim.interpolate({
    inputRange: [0, 1], outputRange: [theme.border, C.green],
  });

  return (
    <View style={[search.wrap, { backgroundColor: theme.surface }]}>
      <Animated.View style={[search.inner, { backgroundColor: theme.inputBg, borderColor }]}>
        <Text style={[search.icon, { color: theme.iconColor }]}>🔍</Text>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Search"
          placeholderTextColor={theme.textMuted}
          style={[search.input, { color: theme.inputText }]}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
        {!!value && (
          <TouchableOpacity onPress={() => onChangeText("")}>
            <Text style={[search.clear, { color: theme.iconColor }]}>✕</Text>
          </TouchableOpacity>
        )}
      </Animated.View>
    </View>
  );
};

// ─── Tab Bar ──────────────────────────────────────────────────────────────────
const TabBar = ({ activeTab, setActiveTab, theme, totalUnread }) => {
  const tabs = ["All", "Unread", "Groups", "Archived"];
  return (
    <View style={[tab.wrap, { backgroundColor: theme.surface, borderBottomColor: theme.divider }]}>
      <FlatList
        data={tabs}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(t) => t}
        contentContainerStyle={tab.list}
        renderItem={({ item }) => {
          const isActive = activeTab === item;
          return (
            <TouchableOpacity
              style={[tab.item, isActive && { borderBottomColor: theme.tabActive, borderBottomWidth: 2.5 }]}
              onPress={() => setActiveTab(item)}
              activeOpacity={0.7}
            >
              <Text style={[tab.label, { color: isActive ? theme.tabActive : theme.tabInactive, fontWeight: isActive ? "700" : "500" }]}>
                {item}
              </Text>
              {item === "Unread" && totalUnread > 0 && (
                <View style={[tab.badge, { backgroundColor: theme.unreadBg }]}>
                  <Text style={[tab.badgeText, { color: theme.unreadText }]}>{totalUnread}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
};

// ─── Chat Row ─────────────────────────────────────────────────────────────────
const ChatRow = ({ item, theme, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn  = () =>
    Animated.spring(scaleAnim, { toValue: 0.985, useNativeDriver: true, speed: 50 }).start();
  const handlePressOut = () =>
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 50 }).start();

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[row.wrap, { backgroundColor: theme.card }]}
        onPress={() => onPress(item)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <Avatar user={item} size={50} theme={theme} showStoryRing />

        <View style={row.content}>
          <View style={row.topRow}>
            <View style={row.nameWrap}>
              {item.pinned && <Text style={[row.pinIcon, { color: theme.pinIcon }]}>📌 </Text>}
              <Text style={[row.name, { color: theme.textPrimary }]} numberOfLines={1}>
                {item.name}
              </Text>
            </View>
            <Text style={[row.time, { color: item.unread > 0 ? theme.tabActive : theme.textMuted }]}>
              {item.online ? "Online" : "Offline"}
            </Text>
          </View>

          <View style={row.bottomRow}>
            <View style={row.msgWrap}>
              {item.muted && <Text style={[row.muteIcon, { color: theme.muteIcon }]}>🔇 </Text>}
              <Text
                style={[row.lastMsg, { color: item.unread > 0 ? theme.textSecondary : theme.textMuted }]}
                numberOfLines={1}
              >
                {/* show last message if exists, else fall back to email */}
                {item.lastMessage || item.email}
              </Text>
            </View>

            {item.unread > 0 && (
              <View style={[row.badge, { backgroundColor: item.muted ? theme.textMuted : theme.unreadBg }]}>
                <Text style={[row.badgeText, { color: item.muted ? theme.surface : theme.unreadText }]}>
                  {item.unread > 99 ? "99+" : item.unread}
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>

      <View style={[row.divider, { backgroundColor: theme.divider, marginLeft: 82 }]} />
    </Animated.View>
  );
};

// ─── Section Header ───────────────────────────────────────────────────────────
const SectionHeader = ({ title, theme }) => (
  <View style={[sec.wrap, { backgroundColor: theme.bg }]}>
    <Text style={[sec.text, { color: theme.textMuted }]}>{title}</Text>
  </View>
);

// ─── Empty State ──────────────────────────────────────────────────────────────
const EmptyState = ({ query, theme }) => (
  <View style={empty.wrap}>
    <Text style={empty.emoji}>{query ? "🔍" : "💬"}</Text>
    <Text style={[empty.title, { color: theme.textPrimary }]}>
      {query ? `No results for "${query}"` : "No chats yet"}
    </Text>
    <Text style={[empty.sub, { color: theme.textMuted }]}>
      {query ? "Try a different name or email" : "Start a new conversation"}
    </Text>
  </View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────
const UserList = ({ navigation }) => {
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const dispatch     = useDispatch();
  const { settings } = useSettings();
  const theme        = settings.isDarkMode ? THEME.dark : THEME.light;

  const [isopen,      setIsopen]      = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab,   setActiveTab]   = useState("All");

  // ── Redux state ────────────────────────────────────────────────────────────
  const rawUsers = useSelector((state) => state.users.users);
  const loading  = useSelector((state) => state.users.loading);
  const error    = useSelector((state) => state.users.error);
  const currentUser = useSelector((state) => state.users.loggedUser);

  // ── Fetch on mount ─────────────────────────────────────────────────────────
  useEffect(() => {
    dispatch(getUsers());
    dispatch(loggedinUser());
  }, [dispatch]);




useEffect(() => {
  if (!currentUser?.id) return;
  connectSocket(currentUser.id, (ids) => setOnlineUserIds(ids));
}, [currentUser?.id]);

  // ── Normalize ──────────────────────────────────────────────────────────────
 const normalizedUsers = useMemo(
  () => (Array.isArray(rawUsers) ? rawUsers : []).map((u) => ({
    ...normalizeUser(u),
    online: onlineUserIds.includes(String(u.id))?true:false, // ✅ green dot
  })),
  [rawUsers, onlineUserIds]
);
console.log(normalizedUsers);


  // ── Filter logic ───────────────────────────────────────────────────────────
  const filteredUsers = useMemo(() => {
    let list = normalizedUsers;

    if (activeTab === "Unread")   list = list.filter((u) => u.unread > 0);
    if (activeTab === "Groups")   list = list.filter((u) => u.isGroup);
    if (activeTab === "Archived") list = [];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.lastMessage.toLowerCase().includes(q)
      );
    }

    return list;
  }, [activeTab, searchQuery, normalizedUsers]);

  // ── Section data ───────────────────────────────────────────────────────────
  const sections = useMemo(() => {
    const pinned = filteredUsers.filter((u) => u.pinned);
    const others = filteredUsers.filter((u) => !u.pinned);
    const result = [];
    if (pinned.length > 0) result.push({ title: "PINNED", data: pinned });
    if (others.length > 0) result.push({ title: pinned.length > 0 ? "ALL CHATS" : "", data: others });
    return result;
  }, [filteredUsers]);

  const totalUnread = useMemo(
    () => normalizedUsers.filter((u) => u.unread > 0).length,
    [normalizedUsers]
  );

 const handleChatPress = useCallback(
  (user) => navigation?.navigate("ChatWindow", { user, receiverId: user.id }),
  [navigation]
);

  // ── Loading screen ─────────────────────────────────────────────────────────
  if (loading && normalizedUsers.length === 0) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={["top"]}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.tabActive} />
        </View>
      </SafeAreaView>
    );
  }

  // ── Error screen ───────────────────────────────────────────────────────────
  if (error && normalizedUsers.length === 0) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={["top"]}>
        <View style={styles.center}>
          <Text style={{ color: theme.textMuted, fontSize: 15, textAlign: "center", paddingHorizontal: 24 }}>
            {error}
          </Text>
          <TouchableOpacity
            style={[styles.retryBtn, { borderColor: theme.tabActive }]}
            onPress={() => dispatch(getUsers())}
          >
            <Text style={{ color: theme.tabActive, fontWeight: "700" }}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={["top"]}>
      <StatusBar
        barStyle={settings.isDarkMode ? "light-content" : "dark-content"}
        backgroundColor={theme.surface}
      />

      {/* ── Header ── */}
      <View style={[styles.header, { backgroundColor: theme.surface }]}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Chats</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn}>
            <Text style={styles.headerBtnIcon}>📷</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn}>
            <Text style={styles.headerBtnIcon}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setIsopen(true)} style={styles.headerBtn}>
            <Text style={styles.headerBtnIcon}>⋮</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Search ── */}
      <SearchBar value={searchQuery} onChangeText={setSearchQuery} theme={theme} />

      {/* ── Tabs ── */}
      {!searchQuery && (
        <TabBar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          theme={theme}
          totalUnread={totalUnread}
        />
      )}

      {/* ── Story Row (only shown when users have stories) ── */}
      {!searchQuery && activeTab === "All" && (
        <StoryRow users={normalizedUsers} theme={theme} />
      )}

      {/* ── List ── */}
      {filteredUsers.length === 0 ? (
        <EmptyState query={searchQuery} theme={theme} />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ChatRow item={item} theme={theme} onPress={handleChatPress} />
          )}
          renderSectionHeader={({ section }) =>
            section.title ? <SectionHeader title={section.title} theme={theme} /> : null
          }
          style={{ backgroundColor: theme.bg }}
          contentContainerStyle={{ paddingBottom: 80 }}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled
          onRefresh={() => dispatch(getUsers())}
          refreshing={!!loading}
        />
      )}

      {/* ── FAB ── */}
      <TouchableOpacity
        style={[fab.btn, { backgroundColor: theme.tabActive }]}
        activeOpacity={0.85}
      >
        <Text style={fab.icon}>💬</Text>
      </TouchableOpacity>

      <ProfileMenu isopen={isopen} setIsopen={setIsopen} navigation={navigation} />
    </SafeAreaView>
  );
};

export default UserList;

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe:   { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  retryBtn: {
    marginTop: 16,
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle:   { fontSize: 24, fontWeight: "800", letterSpacing: -0.5 },
  headerActions: { flexDirection: "row", gap: 4 },
  headerBtn:     { padding: 8 },
  headerBtnIcon: { fontSize: 20 },
});

const search = StyleSheet.create({
  wrap:  { paddingHorizontal: 12, paddingVertical: 8 },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  icon:  { fontSize: 15 },
  input: { flex: 1, fontSize: 15, paddingVertical: 0 },
  clear: { fontSize: 13, padding: 2 },
});

const tab = StyleSheet.create({
  wrap: { borderBottomWidth: 1 },
  list: { paddingHorizontal: 8 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 6,
  },
  label:     { fontSize: 13.5 },
  badge:     { borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2, minWidth: 20, alignItems: "center" },
  badgeText: { fontSize: 10, fontWeight: "700" },
});

const story = StyleSheet.create({
  wrap: { borderBottomWidth: 1 },
  list: { paddingHorizontal: 12, paddingVertical: 10, gap: 16 },
  item: { alignItems: "center", width: 64 },
  name: { fontSize: 11, marginTop: 5, textAlign: "center" },
  addBtn: {
    width: 58, height: 58, borderRadius: 29,
    borderWidth: 1.5, alignItems: "center", justifyContent: "center",
  },
  addIcon: { fontSize: 28, lineHeight: 32, fontWeight: "300" },
});

const row = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 12,
  },
  content:   { flex: 1 },
  topRow:    { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  nameWrap:  { flexDirection: "row", alignItems: "center", flex: 1, marginRight: 8 },
  name:      { fontSize: 16, fontWeight: "600", flex: 1 },
  pinIcon:   { fontSize: 11 },
  time:      { fontSize: 12 },
  bottomRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  msgWrap:   { flexDirection: "row", alignItems: "center", flex: 1, marginRight: 8 },
  muteIcon:  { fontSize: 11 },
  lastMsg:   { fontSize: 13.5, flex: 1 },
  badge: {
    minWidth: 20, height: 20, borderRadius: 10,
    alignItems: "center", justifyContent: "center", paddingHorizontal: 5,
  },
  badgeText: { fontSize: 11, fontWeight: "700" },
  divider:   { height: 1 },
});

const sec = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingVertical: 6 },
  text: { fontSize: 12, fontWeight: "700", letterSpacing: 0.8 },
});

const empty = StyleSheet.create({
  wrap:  { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 80 },
  emoji: { fontSize: 48, marginBottom: 16 },
  title: { fontSize: 17, fontWeight: "700", marginBottom: 8 },
  sub:   { fontSize: 14 },
});

const fab = StyleSheet.create({
  btn: {
    position: "absolute",
    bottom: 24, right: 20,
    width: 58, height: 58,
    borderRadius: 29,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  icon: { fontSize: 24 },
});