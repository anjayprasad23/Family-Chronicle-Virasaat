import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import { Audio } from "expo-av";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  cancelAnimation,
} from "react-native-reanimated";
import Colors from "@/constants/colors";
import { Fonts } from "@/lib/fonts";

interface VoiceRecorderProps {
  onRecordingComplete: (uri: string, duration: number) => void;
  existingUri?: string;
  compact?: boolean;
}

export default function VoiceRecorder({
  onRecordingComplete,
  existingUri,
  compact = false,
}: VoiceRecorderProps) {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordedUri, setRecordedUri] = useState<string | undefined>(
    existingUri
  );
  const [duration, setDuration] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const pulseScale = useSharedValue(1);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (sound) sound.unloadAsync();
    };
  }, [sound]);

  const startRecording = async () => {
    try {
      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) {
        Alert.alert(
          "Permission needed",
          "Please allow microphone access to record voice messages."
        );
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      setRecording(newRecording);
      setIsRecording(true);
      setDuration(0);

      if (Platform.OS !== "web")
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 600 }),
          withTiming(1, { duration: 600 })
        ),
        -1,
        true
      );

      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Failed to start recording", err);
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    cancelAnimation(pulseScale);
    pulseScale.value = 1;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setIsRecording(false);

    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      if (uri) {
        setRecordedUri(uri);
        onRecordingComplete(uri, duration);
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
      });

      if (Platform.OS !== "web")
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      console.error("Failed to stop recording", err);
    }
  };

  const playRecording = async () => {
    if (!recordedUri) return;
    try {
      if (sound) {
        await sound.unloadAsync();
      }
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: recordedUri },
        { shouldPlay: true }
      );
      setSound(newSound);
      setIsPlaying(true);

      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setIsPlaying(false);
        }
      });
    } catch (err) {
      console.error("Failed to play recording", err);
    }
  };

  const stopPlaying = async () => {
    if (sound) {
      await sound.stopAsync();
      setIsPlaying(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        {isRecording ? (
          <View style={styles.compactRecording}>
            <Animated.View style={[styles.compactDot, pulseStyle]}>
              <View style={styles.recordingDot} />
            </Animated.View>
            <Text style={styles.compactTimer}>{formatTime(duration)}</Text>
            <Pressable onPress={stopRecording} style={styles.compactStop}>
              <Ionicons name="stop" size={16} color="#fff" />
            </Pressable>
          </View>
        ) : recordedUri ? (
          <View style={styles.compactPlayback}>
            <Pressable
              onPress={isPlaying ? stopPlaying : playRecording}
              style={styles.compactPlayBtn}
            >
              <Ionicons
                name={isPlaying ? "pause" : "play"}
                size={14}
                color={Colors.saffron}
              />
            </Pressable>
            <Text style={styles.compactLabel}>Voice attached</Text>
            <Pressable
              onPress={() => {
                setRecordedUri(undefined);
                onRecordingComplete("", 0);
              }}
            >
              <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
            </Pressable>
          </View>
        ) : (
          <Pressable onPress={startRecording} style={styles.compactRecord}>
            <Ionicons name="mic" size={18} color={Colors.saffron} />
            <Text style={styles.compactRecordText}>Record Voice</Text>
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {isRecording ? (
        <View style={styles.recordingState}>
          <Animated.View style={[styles.pulseOuter, pulseStyle]}>
            <View style={styles.recordingCircle}>
              <Ionicons name="mic" size={32} color="#fff" />
            </View>
          </Animated.View>
          <Text style={styles.timer}>{formatTime(duration)}</Text>
          <Text style={styles.recordingHint}>Recording...</Text>
          <Pressable onPress={stopRecording} style={styles.stopButton}>
            <Ionicons name="stop" size={20} color="#fff" />
            <Text style={styles.stopText}>Stop</Text>
          </Pressable>
        </View>
      ) : recordedUri ? (
        <View style={styles.playbackState}>
          <Pressable
            onPress={isPlaying ? stopPlaying : playRecording}
            style={styles.playButton}
          >
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={28}
              color="#fff"
            />
          </Pressable>
          <Text style={styles.playbackLabel}>
            {isPlaying ? "Playing..." : "Voice recorded"}
          </Text>
          <View style={styles.playbackActions}>
            <Pressable onPress={startRecording} style={styles.rerecordBtn}>
              <Ionicons name="refresh" size={16} color={Colors.saffron} />
              <Text style={styles.rerecordText}>Re-record</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable onPress={startRecording} style={styles.startButton}>
          <View style={styles.micCircle}>
            <Ionicons name="mic" size={28} color="#fff" />
          </View>
          <Text style={styles.startLabel}>Tap to Record</Text>
          <Text style={styles.startHint}>
            Capture your voice for future generations
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: 16,
  },
  compactContainer: {
    marginTop: 8,
  },
  compactRecording: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.maroon + "15",
    padding: 10,
    borderRadius: 12,
  },
  compactDot: {},
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.error,
  },
  compactTimer: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    color: Colors.maroon,
    flex: 1,
  },
  compactStop: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.error,
    alignItems: "center",
    justifyContent: "center",
  },
  compactPlayback: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.saffron + "12",
    padding: 10,
    borderRadius: 12,
  },
  compactPlayBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.saffron + "20",
    alignItems: "center",
    justifyContent: "center",
  },
  compactLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
  },
  compactRecord: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.saffron + "12",
    padding: 10,
    borderRadius: 12,
  },
  compactRecordText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.saffron,
  },
  recordingState: {
    alignItems: "center",
    gap: 12,
  },
  pulseOuter: {
    padding: 12,
    borderRadius: 50,
    backgroundColor: Colors.error + "15",
  },
  recordingCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.error,
    alignItems: "center",
    justifyContent: "center",
  },
  timer: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 28,
    color: Colors.textPrimary,
  },
  recordingHint: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.error,
  },
  stopButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.textPrimary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 8,
  },
  stopText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 15,
    color: "#fff",
  },
  playbackState: {
    alignItems: "center",
    gap: 10,
  },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.saffron,
    alignItems: "center",
    justifyContent: "center",
  },
  playbackLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    color: Colors.textSecondary,
  },
  playbackActions: {
    flexDirection: "row",
    gap: 12,
  },
  rerecordBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: Colors.saffron + "15",
  },
  rerecordText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.saffron,
  },
  startButton: {
    alignItems: "center",
    gap: 8,
  },
  micCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.saffron,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.saffron,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  startLabel: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 16,
    color: Colors.textPrimary,
    marginTop: 4,
  },
  startHint: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: "center",
  },
});
