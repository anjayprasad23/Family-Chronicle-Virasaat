import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Video, ResizeMode } from "expo-av";
import Colors from "@/constants/colors";
import { Fonts } from "@/lib/fonts";

interface VideoRecorderProps {
  onVideoSelected: (uri: string, duration: number) => void;
  existingUri?: string;
}

export default function VideoRecorder({
  onVideoSelected,
  existingUri,
}: VideoRecorderProps) {
  const [videoUri, setVideoUri] = useState<string | undefined>(existingUri);
  const videoRef = useRef<Video>(null);

  const recordVideo = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission needed",
          "Please allow camera access to record video messages."
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["videos"],
        videoMaxDuration: 10,
        videoQuality: ImagePicker.UIImagePickerControllerQualityType.Medium,
        allowsEditing: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setVideoUri(asset.uri);
        onVideoSelected(asset.uri, asset.duration ? asset.duration / 1000 : 10);
        if (Platform.OS !== "web")
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (err) {
      console.error("Failed to record video", err);
    }
  };

  const pickVideo = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["videos"],
        videoMaxDuration: 10,
        allowsEditing: true,
        videoQuality: ImagePicker.UIImagePickerControllerQualityType.Medium,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setVideoUri(asset.uri);
        onVideoSelected(asset.uri, asset.duration ? asset.duration / 1000 : 10);
        if (Platform.OS !== "web")
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (err) {
      console.error("Failed to pick video", err);
    }
  };

  if (videoUri) {
    return (
      <View style={styles.previewContainer}>
        <Video
          ref={videoRef}
          source={{ uri: videoUri }}
          style={styles.videoPreview}
          useNativeControls
          resizeMode={ResizeMode.COVER}
          isLooping={false}
        />
        <View style={styles.previewActions}>
          <Pressable onPress={recordVideo} style={styles.reRecordBtn}>
            <Ionicons name="videocam" size={16} color={Colors.accent} />
            <Text style={styles.reRecordText}>Re-record</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setVideoUri(undefined);
              onVideoSelected("", 0);
            }}
            style={styles.removeBtn}
          >
            <Ionicons name="trash-outline" size={16} color={Colors.error} />
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.accent + "15", Colors.deepPurple + "08"]}
        style={styles.promptCard}
      >
        <View style={styles.iconCircle}>
          <Ionicons name="videocam" size={32} color={Colors.accent} />
        </View>
        <Text style={styles.promptTitle}>Record for Future Generations</Text>
        <Text style={styles.promptHint}>
          Capture a 10-second video message that your grandchildren and
          great-grandchildren will cherish forever.
        </Text>
        <View style={styles.buttonRow}>
          <Pressable
            onPress={recordVideo}
            style={({ pressed }) => [
              styles.recordBtn,
              { opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Ionicons name="videocam" size={18} color="#fff" />
            <Text style={styles.recordBtnText}>Record</Text>
          </Pressable>
          <Pressable
            onPress={pickVideo}
            style={({ pressed }) => [
              styles.galleryBtn,
              { opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Ionicons name="images-outline" size={18} color={Colors.accent} />
            <Text style={styles.galleryBtnText}>Gallery</Text>
          </Pressable>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  promptCard: {
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.accent + "20",
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.accent + "15",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  promptTitle: {
    fontFamily: Fonts.headingSemi,
    fontSize: 17,
    color: Colors.textPrimary,
    textAlign: "center",
  },
  promptHint: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },
  recordBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.accent,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  recordBtnText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
    color: "#fff",
  },
  galleryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.accent + "12",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  galleryBtnText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
    color: Colors.accent,
  },
  previewContainer: {
    marginTop: 8,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#000",
  },
  videoPreview: {
    width: "100%",
    height: 200,
    borderRadius: 16,
  },
  previewActions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 10,
    backgroundColor: Colors.cardBg,
  },
  reRecordBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: Colors.accent + "12",
  },
  reRecordText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.accent,
  },
  removeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: Colors.error + "10",
  },
  removeText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.error,
  },
});
