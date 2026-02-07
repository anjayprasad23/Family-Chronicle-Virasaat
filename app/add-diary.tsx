import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { Fonts } from "@/lib/fonts";
import { DiaryStorage, type DiaryEntry } from "@/lib/storage";
import VoiceRecorder from "@/components/VoiceRecorder";

const MOODS: { key: DiaryEntry["mood"]; icon: string; label: string }[] = [
  { key: "happy", icon: "sunny", label: "Happy" },
  { key: "grateful", icon: "heart", label: "Grateful" },
  { key: "reflective", icon: "moon", label: "Reflective" },
  { key: "celebratory", icon: "sparkles", label: "Celebratory" },
  { key: "challenging", icon: "thunderstorm", label: "Challenging" },
];

const CATEGORIES: { key: DiaryEntry["category"]; label: string }[] = [
  { key: "moment", label: "Moment" },
  { key: "milestone", label: "Milestone" },
  { key: "celebration", label: "Celebration" },
  { key: "reflection", label: "Reflection" },
];

export default function AddDiaryScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<DiaryEntry["mood"]>("happy");
  const [category, setCategory] = useState<DiaryEntry["category"]>("moment");
  const [saving, setSaving] = useState(false);
  const [voiceUri, setVoiceUri] = useState("");

  const canSave = title.trim().length > 0 && content.trim().length > 0;

  const handleSave = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await DiaryStorage.add({
      title: title.trim(),
      content: content.trim(),
      mood,
      category,
      date: new Date().toISOString(),
      voiceUri: voiceUri || undefined,
    });
    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.header, { paddingTop: insets.top + webTopInset + 8 }]}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>New Diary Entry</Text>
        <Pressable
          onPress={handleSave}
          disabled={!canSave || saving}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : canSave ? 1 : 0.4 }]}
        >
          <Ionicons name="checkmark" size={28} color={canSave ? Colors.primary : Colors.textMuted} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.form}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>How are you feeling?</Text>
        <View style={styles.moodRow}>
          {MOODS.map((m) => (
            <Pressable
              key={m.key}
              onPress={() => {
                setMood(m.key);
                if (Platform.OS !== "web") Haptics.selectionAsync();
              }}
              style={[
                styles.moodOption,
                mood === m.key && styles.moodOptionActive,
              ]}
            >
              <Ionicons
                name={m.icon as any}
                size={20}
                color={mood === m.key ? Colors.primary : Colors.textMuted}
              />
              <Text
                style={[
                  styles.moodLabel,
                  mood === m.key && styles.moodLabelActive,
                ]}
              >
                {m.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryRow}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c.key}
              onPress={() => {
                setCategory(c.key);
                if (Platform.OS !== "web") Haptics.selectionAsync();
              }}
              style={[
                styles.categoryChip,
                category === c.key && styles.categoryChipActive,
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  category === c.key && styles.categoryTextActive,
                ]}
              >
                {c.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="What happened today?"
          placeholderTextColor={Colors.textMuted}
          maxLength={100}
        />

        <Text style={styles.label}>Entry</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={content}
          onChangeText={setContent}
          placeholder="Write about this moment..."
          placeholderTextColor={Colors.textMuted}
          multiline
          textAlignVertical="top"
        />

        <VoiceRecorder
          compact={true}
          existingUri={voiceUri || undefined}
          onRecordingComplete={(uri, _duration) => setVoiceUri(uri)}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.cream,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  headerTitle: {
    fontFamily: Fonts.headingSemi,
    fontSize: 18,
    color: Colors.textPrimary,
  },
  form: {
    padding: 20,
    paddingBottom: 40,
  },
  label: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: 8,
    marginTop: 16,
  },
  moodRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  moodOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.warmGray,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  moodOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + "10",
  },
  moodLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.textMuted,
  },
  moodLabelActive: {
    color: Colors.primary,
  },
  categoryRow: {
    flexDirection: "row",
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.warmGray,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  categoryChipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + "10",
  },
  categoryText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.textMuted,
  },
  categoryTextActive: {
    color: Colors.primary,
  },
  input: {
    fontFamily: Fonts.body,
    fontSize: 16,
    color: Colors.textPrimary,
    backgroundColor: Colors.cardBg,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: {
    minHeight: 150,
    maxHeight: 300,
  },
});
