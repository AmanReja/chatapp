import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Image,
  Animated,
  Pressable,
  Modal,
} from "react-native";

// ─── Palette ──────────────────────────────────────────────────────────────────
const C = {
  sentBg:           "#005C4B",
  sentText:         "#E9EDEF",
  sentTime:         "rgba(233,237,239,0.6)",
  receivedBg:       "#1F2C34",
  receivedText:     "#E9EDEF",
  receivedTime:     "rgba(233,237,239,0.6)",
  quoteBorder:      "#25D366",
  quoteBg:          "rgba(0,0,0,0.2)",
  quoteText:        "#8696A0",
  quoteName:        "#25D366",
  reactionBg:       "#2A3942",
  reactionBorder:   "#111B21",
  menuBg:           "#233138",
  menuText:         "#E9EDEF",
  menuDivider:      "#2A3942",
  menuDanger:       "#EF4444",
  green:            "#25D366",
  greenDim:         "#8696A0",
  tickSeen:         "#53BDEB",
  tickSent:         "#8696A0",
};

// ─── Ticks ────────────────────────────────────────────────────────────────────
const Ticks = ({ status }) => {
  if (!status || status === "sending") {
    return <Text style={styles.tickSending}>🕐</Text>;
  }
  const color = status === "seen" ? C.tickSeen : C.tickSent;
  const double = status === "delivered" || status === "seen";
  return (
    <Text style={[styles.tick, { color }]}>{double ? "✓✓" : "✓"}</Text>
  );
};

// ─── Quote Bubble ─────────────────────────────────────────────────────────────
const QuoteBubble = ({ quote }) => {
  if (!quote) return null;
  return (
    <View style={styles.quoteWrap}>
      <View style={styles.quoteLine} />
      <View style={styles.quoteContent}>
        <Text style={styles.quoteName} numberOfLines={1}>
          {quote.senderName || "You"}
        </Text>
        <Text style={styles.quoteText} numberOfLines={2}>
          {quote.text ||
            (quote.type === "image"
              ? "📷 Photo"
              : quote.type === "audio"
              ? "🎤 Voice message"
              : "📎 File")}
        </Text>
      </View>
    </View>
  );
};

// ─── Reactions ────────────────────────────────────────────────────────────────
const Reactions = ({ reactions, isSent }) => {
  if (!reactions || reactions.length === 0) return null;
  return (
    <View
      style={[
        styles.reactionsRow,
        isSent ? styles.reactionsRight : styles.reactionsLeft,
      ]}
    >
      {reactions.map((r, i) => (
        <View key={i} style={styles.reactionPill}>
          <Text style={styles.reactionEmoji}>{r.emoji}</Text>
          {r.count > 1 && (
            <Text style={styles.reactionCount}>{r.count}</Text>
          )}
        </View>
      ))}
    </View>
  );
};

// ─── Audio Bubble ─────────────────────────────────────────────────────────────
const AudioBubble = ({ duration = "0:30", isSent }) => {
  const [playing, setPlaying] = useState(false);
  const bars = [3,5,8,6,10,7,4,9,6,5,8,4,7,10,6,4,8,5,9,7,4,6,10,5,8];

  return (
    <View style={styles.audioWrap}>
      <TouchableOpacity
        onPress={() => setPlaying((p) => !p)}
        style={[
          styles.playBtn,
          {
            backgroundColor: isSent
              ? "rgba(255,255,255,0.15)"
              : "rgba(37,211,102,0.15)",
          },
        ]}
      >
        <Text style={[styles.playIcon, { color: isSent ? "#fff" : C.green }]}>
          {playing ? "⏸" : "▶"}
        </Text>
      </TouchableOpacity>

      <View style={styles.waveform}>
        {bars.map((h, i) => (
          <View
            key={i}
            style={[
              styles.waveBar,
              {
                height: h,
                backgroundColor:
                  i < (playing ? 12 : 0)
                    ? C.green
                    : isSent
                    ? "rgba(255,255,255,0.35)"
                    : "rgba(134,150,160,0.5)",
              },
            ]}
          />
        ))}
      </View>

      <Text
        style={[
          styles.audioDuration,
          { color: isSent ? C.sentTime : C.receivedTime },
        ]}
      >
        {duration}
      </Text>
    </View>
  );
};

// ─── File Bubble ──────────────────────────────────────────────────────────────
const FileBubble = ({ file }) => (
  <View style={styles.fileWrap}>
    <View style={styles.fileIconWrap}>
      <Text style={styles.fileIconText}>📄</Text>
    </View>
    <View style={styles.fileInfo}>
      <Text style={styles.fileName} numberOfLines={1}>
        {file?.name || "document.pdf"}
      </Text>
      <Text style={styles.fileSize}>
        {file?.size || "2.4 MB"} · {file?.ext || "PDF"}
      </Text>
    </View>
    <TouchableOpacity style={styles.fileDownload}>
      <Text style={styles.fileDownloadIcon}>⬇</Text>
    </TouchableOpacity>
  </View>
);

// ─── Context Menu ─────────────────────────────────────────────────────────────
const ContextMenu = ({
  visible,
  onClose,
  onReply,
  onReact,
  onCopy,
  onDelete,
  isSent,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 80,
        friction: 10,
      }).start();
    } else {
      scaleAnim.setValue(0);
    }
  }, [visible]);

  if (!visible) return null;

  const EMOJIS = ["❤️", "😂", "😮", "😢", "👍", "🙏"];

  return (
    <Modal
      transparent
      animationType="none"
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={menu.overlay}>
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                menu.container,
                { transform: [{ scale: scaleAnim }] },
                isSent ? menu.containerRight : menu.containerLeft,
              ]}
            >
              {/* Emoji strip */}
              <View style={menu.emojiRow}>
                {EMOJIS.map((e) => (
                  <TouchableOpacity
                    key={e}
                    style={menu.emojiBtn}
                    onPress={() => {
                      onReact?.(e);
                      onClose();
                    }}
                  >
                    <Text style={menu.emoji}>{e}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={menu.divider} />

              {/* Reply */}
              <TouchableOpacity
                style={menu.item}
                onPress={() => { onReply?.(); onClose(); }}
              >
                <Text style={menu.itemText}>↩  Reply</Text>
              </TouchableOpacity>

              {/* Copy */}
              <TouchableOpacity
                style={menu.item}
                onPress={() => { onCopy?.(); onClose(); }}
              >
                <Text style={menu.itemText}>📋  Copy</Text>
              </TouchableOpacity>

              {/* Delete — sent only */}
              {isSent && (
                <>
                  <View style={menu.divider} />
                  <TouchableOpacity
                    style={menu.item}
                    onPress={() => { onDelete?.(); onClose(); }}
                  >
                    <Text style={[menu.itemText, { color: C.menuDanger }]}>
                      🗑  Delete
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </Animated.View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

// ─── ChatBubble ───────────────────────────────────────────────────────────────
/**
 * Props:
 * @param {object}  message
 *   @param {string}  id
 *   @param {"text"|"image"|"audio"|"file"} type
 *   @param {string}  text
 *   @param {string}  imageUri
 *   @param {string}  audioDuration
 *   @param {object}  file          { name, size, ext }
 *   @param {string}  time
 *   @param {"sending"|"sent"|"delivered"|"seen"} status
 *   @param {boolean} isSent
 *   @param {object}  quote         { senderName, text, type }
 *   @param {Array}   reactions     [{ emoji, count }]
 *   @param {boolean} isFirst
 *   @param {boolean} isLast
 *   @param {string}  senderName
 *   @param {string}  senderAvatar
 *
 * @param {function} onReply        (message) => void
 * @param {function} onReact        (message, emoji) => void
 * @param {function} onCopy         (message) => void
 * @param {function} onDelete       (message) => void
 * @param {function} onImagePress   (message) => void
 */
const ChatBubble = ({
  message,
  onReply,
  onReact,
  onCopy,
  onDelete,
  onImagePress,
}) => {
  // ✅ Null guard — prevent crash if message is undefined
  if (!message) return null;

  const {
    type = "text",
    text,
    imageUri,
    audioDuration,
    file,
    time,
    status,
    isSent = false,
    quote,
    reactions,
    isFirst = true,
    isLast = true,
    senderName,
    senderAvatar,
  } = message;

  const [menuVisible, setMenuVisible] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleLongPress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1,    duration: 80, useNativeDriver: true }),
    ]).start(() => setMenuVisible(true));
  };

  // Dynamic border radius — tail effect
  const sentRadius = {
    borderTopLeftRadius:     18,
    borderTopRightRadius:    isFirst ? 4 : 18,
    borderBottomLeftRadius:  18,
    borderBottomRightRadius: isLast  ? 18 : 4,
  };
  const receivedRadius = {
    borderTopLeftRadius:     isFirst ? 4 : 18,
    borderTopRightRadius:    18,
    borderBottomLeftRadius:  isLast  ? 18 : 4,
    borderBottomRightRadius: 18,
  };

  const isImageOnly = type === "image" && !text;

  const bubbleStyle = [
    styles.bubble,
    isSent ? styles.bubbleSent : styles.bubbleReceived,
    isSent ? sentRadius : receivedRadius,
    isImageOnly && styles.bubbleImageOnly,
  ];

  return (
    <>
      <View style={[styles.row, isSent ? styles.rowRight : styles.rowLeft]}>

        {/* Avatar slot — received side only */}
        {!isSent && (
          <View style={styles.avatarSlot}>
            {isLast ? (
              senderAvatar ? (
                <Image source={{ uri: senderAvatar }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarInitial}>
                    {(senderName || "?")[0].toUpperCase()}
                  </Text>
                </View>
              )
            ) : null}
          </View>
        )}

        {/* Bubble column */}
        <View style={styles.bubbleColumn}>

          {/* Sender name for group received */}
          {!isSent && isFirst && senderName && (
            <Text style={styles.senderName}>{senderName}</Text>
          )}

          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Pressable onLongPress={handleLongPress} delayLongPress={200}>
              <View style={bubbleStyle}>

                {/* Quote */}
                <QuoteBubble quote={quote} />

                {/* Text */}
                {type === "text" && (
                  <Text
                    style={[
                      styles.msgText,
                      isSent ? styles.msgTextSent : styles.msgTextReceived,
                    ]}
                  >
                    {text}
                  </Text>
                )}

                {/* Image */}
                {type === "image" && (
                  <TouchableOpacity
                    activeOpacity={0.92}
                    onPress={() => onImagePress?.(message)}
                  >
                    <Image
                      source={{ uri: imageUri }}
                      style={styles.msgImage}
                      resizeMode="cover"
                    />
                    {!!text && (
                      <Text
                        style={[
                          styles.msgText,
                          styles.imageCaption,
                          isSent ? styles.msgTextSent : styles.msgTextReceived,
                        ]}
                      >
                        {text}
                      </Text>
                    )}
                  </TouchableOpacity>
                )}

                {/* Audio */}
                {type === "audio" && (
                  <AudioBubble duration={audioDuration} isSent={isSent} />
                )}

                {/* File */}
                {type === "file" && <FileBubble file={file} />}

                {/* Timestamp + ticks */}
                <View
                  style={[
                    styles.metaRow,
                    isImageOnly && styles.metaOverlay,
                  ]}
                >
                  <Text
                    style={[
                      styles.timeText,
                      { color: isSent ? C.sentTime : C.receivedTime },
                    ]}
                  >
                    {time}
                  </Text>
                  {isSent && <Ticks status={status} />}
                </View>

              </View>
            </Pressable>
          </Animated.View>

          {/* Reactions */}
          <Reactions reactions={reactions} isSent={isSent} />

        </View>
      </View>

      {/* Context menu */}
      <ContextMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        isSent={isSent}
        onReply={() => onReply?.(message)}
        onReact={(emoji) => onReact?.(message, emoji)}
        onCopy={() => onCopy?.(message)}
        onDelete={() => onDelete?.(message)}
      />
    </>
  );
};

export default ChatBubble;

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    marginVertical: 2,
    paddingHorizontal: 10,
    alignItems: "flex-end",
  },
  rowRight: { justifyContent: "flex-end" },
  rowLeft:  { justifyContent: "flex-start" },

  avatarSlot: {
    width: 30,
    marginRight: 6,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  avatarFallback: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#2A3942",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontSize: 12,
    fontWeight: "700",
    color: C.green,
  },

  bubbleColumn: { maxWidth: "78%" },

  senderName: {
    fontSize: 12,
    fontWeight: "600",
    color: C.green,
    marginBottom: 3,
    marginLeft: 4,
  },

  bubble: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 6,
    marginBottom: 2,
  },
  bubbleSent:      { backgroundColor: C.sentBg },
  bubbleReceived:  { backgroundColor: C.receivedBg },
  bubbleImageOnly: {
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 0,
    overflow: "hidden",
  },

  msgText: { fontSize: 15, lineHeight: 20 },
  msgTextSent:     { color: C.sentText },
  msgTextReceived: { color: C.receivedText },
  imageCaption: {
    paddingHorizontal: 10,
    paddingTop: 6,
  },

  msgImage: {
    width: 220,
    height: 180,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 3,
    gap: 3,
  },
  metaOverlay: {
    position: "absolute",
    bottom: 6,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.45)",
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 2,
    marginTop: 0,
  },
  timeText:     { fontSize: 11 },
  tick:         { fontSize: 11, fontWeight: "700" },
  tickSending:  { fontSize: 10, color: C.tickSent },

  quoteWrap: {
    flexDirection: "row",
    backgroundColor: C.quoteBg,
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 6,
  },
  quoteLine:    { width: 3, backgroundColor: C.quoteBorder },
  quoteContent: { flex: 1, paddingHorizontal: 8, paddingVertical: 5 },
  quoteName: {
    fontSize: 12,
    fontWeight: "700",
    color: C.quoteName,
    marginBottom: 2,
  },
  quoteText: { fontSize: 12, color: C.quoteText },

  reactionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 3,
    marginHorizontal: 4,
  },
  reactionsRight: { justifyContent: "flex-end" },
  reactionsLeft:  { justifyContent: "flex-start" },
  reactionPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.reactionBg,
    borderWidth: 1,
    borderColor: C.reactionBorder,
    borderRadius: 20,
    paddingHorizontal: 7,
    paddingVertical: 3,
    gap: 3,
  },
  reactionEmoji: { fontSize: 13 },
  reactionCount: { fontSize: 11, color: C.receivedText, fontWeight: "600" },

  audioWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
    minWidth: 180,
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  playIcon: { fontSize: 14 },
  waveform: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    height: 24,
  },
  waveBar:      { width: 3, borderRadius: 2 },
  audioDuration: { fontSize: 11, minWidth: 30 },

  fileWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
    minWidth: 200,
  },
  fileIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "rgba(37,211,102,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  fileIconText:     { fontSize: 20 },
  fileInfo:         { flex: 1 },
  fileName: {
    fontSize: 13,
    fontWeight: "600",
    color: C.receivedText,
    marginBottom: 2,
  },
  fileSize:         { fontSize: 11, color: C.greenDim },
  fileDownload:     { padding: 6 },
  fileDownloadIcon: { fontSize: 16, color: C.green },
});

// ─── Menu Styles ──────────────────────────────────────────────────────────────
const menu = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  container: {
    backgroundColor: C.menuBg,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 20,
    alignSelf: "center",
    width: 240,
  },
  containerRight: { alignSelf: "flex-end" },
  containerLeft:  { alignSelf: "flex-start" },
  emojiRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  emojiBtn:  { padding: 6 },
  emoji:     { fontSize: 24 },
  divider:   { height: 1, backgroundColor: C.menuDivider },
  item:      { paddingVertical: 13, paddingHorizontal: 18 },
  itemText:  { fontSize: 15, color: C.menuText, fontWeight: "500" },
});