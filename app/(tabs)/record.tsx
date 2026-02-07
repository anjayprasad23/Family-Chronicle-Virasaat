import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
  TextInput,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { Fonts } from "@/lib/fonts";
import VoiceRecorder from "@/components/VoiceRecorder";
import VideoRecorder from "@/components/VideoRecorder";
import {
  VoiceStorage,
  VideoStorage,
  type VoiceRecording,
  type VideoRecording,
} from "@/lib/storage";
import { Audio } from "expo-av";

type TimelineItem = {
  id: string;
  title: string;
  type: "voice" | "video";
  uri: string;
  duration: number;
  location?: string;
  message?: string;
  createdAt: string;
};

export default function RecordScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const [voiceUri, setVoiceUri] = useState("");
  const [voiceDuration, setVoiceDuration] = useState(0);
  const [voiceTitle, setVoiceTitle] = useState("");
  const [voiceLocation, setVoiceLocation] = useState("");

  const [videoUri, setVideoUri] = useState("");
  const [videoDuration, setVideoDuration] = useState(0);
  const [videoTitle, setVideoTitle] = useState("");
  const [videoMessage, setVideoMessage] = useState("");

  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  const loadTimeline = useCallback(async () => {
    const [voices, videos] = await Promise.all([
      VoiceStorage.getAll(),
      VideoStorage.getAll(),
    ]);

    const voiceItems: TimelineItem[] = voices.map((v) => ({
      id: v.id,
      title: v.title,
      type: "voice" as const,
      uri: v.uri,
      duration: v.duration,
      location: v.location,
      createdAt: v.createdAt,
    }));

    const videoItems: TimelineItem[] = videos.map((v) => ({
      id: v.id,
      title: v.title,
      type: "video" as const,
      uri: v.uri,
      duration: v.duration,
      message: v.message,
      createdAt: v.createdAt,
    }));

    const combined = [...voiceItems, ...videoItems].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setTimeline(combined);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadTimeline();
      return () => {
        if (sound) {
          sound.unloadAsync();
        }
      };
    }, [loadTimeline])
  );

  const saveVoiceRecording = async () => {
    if (!voiceUri) {
      Alert.alert("No Recording", "Please record a voice message first.");
      return;
    }
    if (!voiceTitle.trim()) {
      Alert.alert("Title Required", "Please enter a title for your recording.");
      return;
    }

    await VoiceStorage.add({
      title: voiceTitle.trim(),
      uri: voiceUri,
      duration: voiceDuration,
      location: voiceLocation.trim() || undefined,
      linkedType: "standalone",
    });

    if (Platform.OS !== "web")
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    setVoiceUri("");
    setVoiceDuration(0);
    setVoiceTitle("");
    setVoiceLocation("");
    loadTimeline();
    Alert.alert("Saved", "Your voice recording has been preserved.");
  };

  const saveVideoRecording = async () => {
    if (!videoUri) {
      Alert.alert("No Video", "Please record or select a video first.");
      return;
    }
    if (!videoTitle.trim()) {
      Alert.alert(
        "Title Required",
        "Please enter a title for your video message."
      );
      return;
    }

    await VideoStorage.add({
      title: videoTitle.trim(),
      uri: videoUri,
      duration: videoDuration,
      message: videoMessage.trim() || undefined,
    });

    if (Platform.OS !== "web")
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    setVideoUri("");
    setVideoDuration(0);
    setVideoTitle("");
    setVideoMessage("");
    loadTimeline();
    Alert.alert("Saved", "Your video message has been preserved.");
  };

  const playVoice = async (item: TimelineItem) => {
    try {
      if (sound) {
        await sound.unloadAsync();
        setSound(null);
      }
      if (playingId === item.id) {
        setPlayingId(null);
        return;
      }
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: item.uri },
        { shouldPlay: true }
      );
      setSound(newSound);
      setPlayingId(item.id);
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setPlayingId(null);
        }
      });
    } catch (err) {
      console.error("Failed to play", err);
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.cream }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: (insets.top || webTopInset) + 12,
            paddingBottom: (insets.bottom || webBottomInset) + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient
          colors={Colors.gradientHero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.headerDecor}>
            <View style={styles.decorCircle1} />
            <View style={styles.decorCircle2} />
          </View>
          <Ionicons
            name="mic"
            size={36}
            color="rgba(255,255,255,0.9)"
            style={styles.headerIcon}
          />
          <Text style={styles.headerTitle}>Preserve Your Voice</Text>
          <Text style={styles.headerSubtitle}>
            Record memories that echo through generations
          </Text>
        </LinearGradient>

        <View style={styles.sectionWrapper}>
          <View style={styles.sectionHeader}>
            <LinearGradient
              colors={Colors.gradientSaffron}
              style={styles.sectionIconBg}
            >
              <Ionicons name="mic" size={18} color="#fff" />
            </LinearGradient>
            <View>
              <Text style={styles.sectionTitle}>Voice Message</Text>
              <Text style={styles.sectionDesc}>
                Record at places you visit
              </Text>
            </View>
          </View>

          <View style={styles.sectionCard}>
            <VoiceRecorder
              onRecordingComplete={(uri, dur) => {
                setVoiceUri(uri);
                setVoiceDuration(dur);
              }}
              existingUri={voiceUri || undefined}
            />

            <TextInput
              testID="voice-title-input"
              style={styles.input}
              placeholder="Recording title"
              placeholderTextColor={Colors.textMuted}
              value={voiceTitle}
              onChangeText={setVoiceTitle}
            />
            <TextInput
              testID="voice-location-input"
              style={styles.input}
              placeholder="Location name (optional)"
              placeholderTextColor={Colors.textMuted}
              value={voiceLocation}
              onChangeText={setVoiceLocation}
            />

            <Pressable
              testID="save-voice-btn"
              onPress={saveVoiceRecording}
              style={({ pressed }) => [
                styles.saveBtn,
                { backgroundColor: Colors.saffron, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.saveBtnText}>Save Voice Recording</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionWrapper}>
          <View style={styles.sectionHeader}>
            <LinearGradient
              colors={Colors.gradientMaroon}
              style={styles.sectionIconBg}
            >
              <Ionicons name="videocam" size={18} color="#fff" />
            </LinearGradient>
            <View>
              <Text style={styles.sectionTitle}>Video Message</Text>
              <Text style={styles.sectionDesc}>
                10-second clips for future generations
              </Text>
            </View>
          </View>

          <View style={styles.sectionCard}>
            <VideoRecorder
              onVideoSelected={(uri, dur) => {
                setVideoUri(uri);
                setVideoDuration(dur);
              }}
              existingUri={videoUri || undefined}
            />

            <TextInput
              testID="video-title-input"
              style={[styles.input, { marginTop: 12 }]}
              placeholder="Video title"
              placeholderTextColor={Colors.textMuted}
              value={videoTitle}
              onChangeText={setVideoTitle}
            />
            <TextInput
              testID="video-message-input"
              style={styles.input}
              placeholder="Short message (optional)"
              placeholderTextColor={Colors.textMuted}
              value={videoMessage}
              onChangeText={setVideoMessage}
            />

            <Pressable
              testID="save-video-btn"
              onPress={saveVideoRecording}
              style={({ pressed }) => [
                styles.saveBtn,
                { backgroundColor: Colors.accent, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.saveBtnText}>Save Video Message</Text>
            </Pressable>
          </View>
        </View>

        {timeline.length > 0 && (
          <View style={styles.timelineSection}>
            <View style={styles.timelineHeader}>
              <Ionicons name="time" size={20} color={Colors.gold} />
              <Text style={styles.timelineTitle}>Past Recordings</Text>
            </View>

            {timeline.map((item) => (
              <Pressable
                testID={`timeline-item-${item.id}`}
                key={item.id}
                style={styles.timelineCard}
                onPress={() => {
                  if (item.type === "voice") {
                    playVoice(item);
                  }
                }}
              >
                <View style={styles.timelineLeft}>
                  <View
                    style={[
                      styles.timelineDot,
                      {
                        backgroundColor:
                          item.type === "voice" ? Colors.saffron : Colors.accent,
                      },
                    ]}
                  >
                    <Ionicons
                      name={item.type === "voice" ? "mic" : "videocam"}
                      size={14}
                      color="#fff"
                    />
                  </View>
                  {timeline.indexOf(item) < timeline.length - 1 && (
                    <View style={styles.timelineLine} />
                  )}
                </View>

                <View style={styles.timelineContent}>
                  <View style={styles.timelineRow}>
                    <Text style={styles.timelineItemTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <View
                      style={[
                        styles.typeBadge,
                        {
                          backgroundColor:
                            item.type === "voice"
                              ? Colors.saffron + "18"
                              : Colors.accent + "18",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.typeBadgeText,
                          {
                            color:
                              item.type === "voice"
                                ? Colors.saffron
                                : Colors.accent,
                          },
                        ]}
                      >
                        {item.type === "voice" ? "Voice" : "Video"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.timelineMeta}>
                    <Text style={styles.timelineDate}>
                      {formatDate(item.createdAt)}
                    </Text>
                    <Text style={styles.timelineDuration}>
                      {formatDuration(item.duration)}
                    </Text>
                    {item.location && (
                      <View style={styles.locationTag}>
                        <Ionicons
                          name="location-outline"
                          size={11}
                          color={Colors.teal}
                        />
                        <Text style={styles.locationText}>{item.location}</Text>
                      </View>
                    )}
                  </View>

                  {item.type === "voice" && (
                    <View style={styles.playIndicator}>
                      <Ionicons
                        name={
                          playingId === item.id
                            ? "pause-circle"
                            : "play-circle"
                        }
                        size={28}
                        color={Colors.saffron}
                      />
                    </View>
                  )}
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {timeline.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons
              name="albums-outline"
              size={40}
              color={Colors.textMuted}
            />
            <Text style={styles.emptyText}>
              No recordings yet. Start preserving your memories above.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  headerGradient: {
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    overflow: "hidden",
    marginBottom: 20,
  },
  headerDecor: {
    ...StyleSheet.absoluteFillObject,
  },
  decorCircle1: {
    position: "absolute",
    top: -30,
    right: -30,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  decorCircle2: {
    position: "absolute",
    bottom: -20,
    left: -20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  headerIcon: {
    marginBottom: 8,
  },
  headerTitle: {
    fontFamily: Fonts.heading,
    fontSize: 24,
    color: "#fff",
    textAlign: "center",
  },
  headerSubtitle: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    textAlign: "center",
    marginTop: 6,
  },
  sectionWrapper: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  sectionIconBg: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontFamily: Fonts.headingSemi,
    fontSize: 18,
    color: Colors.textPrimary,
  },
  sectionDesc: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 1,
  },
  sectionCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  input: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.textPrimary,
    backgroundColor: Colors.cream,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 14,
  },
  saveBtnText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 15,
    color: "#fff",
  },
  timelineSection: {
    marginTop: 4,
    marginBottom: 16,
  },
  timelineHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  timelineTitle: {
    fontFamily: Fonts.headingSemi,
    fontSize: 18,
    color: Colors.textPrimary,
  },
  timelineCard: {
    flexDirection: "row",
    marginBottom: 4,
  },
  timelineLeft: {
    alignItems: "center",
    width: 36,
    marginRight: 12,
  },
  timelineDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: Colors.borderLight,
    marginVertical: 4,
  },
  timelineContent: {
    flex: 1,
    backgroundColor: Colors.cardBg,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  timelineItemTitle: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 15,
    color: Colors.textPrimary,
    flex: 1,
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  typeBadgeText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 11,
  },
  timelineMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 6,
  },
  timelineDate: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
  },
  timelineDuration: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  locationTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  locationText: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.teal,
  },
  playIndicator: {
    position: "absolute",
    right: 12,
    bottom: 12,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: "center",
    maxWidth: 240,
  },
});
