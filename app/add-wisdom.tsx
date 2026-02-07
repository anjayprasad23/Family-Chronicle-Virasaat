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
import { WisdomStorage, type WisdomEntry } from "@/lib/storage";
import VoiceRecorder from "@/components/VoiceRecorder";

const CATEGORIES: {
  key: WisdomEntry["category"];
  icon: string;
  label: string;
}[] = [
  { key: "life-lesson", icon: "school-outline", label: "Life Lesson" },
  { key: "tradition", icon: "flame-outline", label: "Tradition" },
  { key: "career", icon: "briefcase-outline", label: "Career" },
  { key: "innovation", icon: "rocket-outline", label: "Innovation" },
  { key: "values", icon: "heart-outline", label: "Values" },
  { key: "story", icon: "book-outline", label: "Story" },
];

export default function AddWisdomScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] =
    useState<WisdomEntry["category"]>("life-lesson");
  const [era, setEra] = useState("");
  const [saving, setSaving] = useState(false);
  const [voiceUri, setVoiceUri] = useState("");

  const canSave =
    title.trim().length > 0 &&
    content.trim().length > 0 &&
    author.trim().length > 0;

  const handleSave = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await WisdomStorage.add({
      title: title.trim(),
      content: content.trim(),
      author: author.trim(),
      category,
      era: era.trim() || undefined,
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
        <Text style={styles.headerTitle}>Preserve Wisdom</Text>
        <Pressable
          onPress={handleSave}
          disabled={!canSave || saving}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : canSave ? 1 : 0.4 }]}
        >
          <Ionicons name="checkmark" size={28} color={canSave ? Colors.gold : Colors.textMuted} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.form}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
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
              <Ionicons
                name={c.icon as any}
                size={14}
                color={category === c.key ? Colors.gold : Colors.textMuted}
              />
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
          placeholder="e.g., The Value of Patience"
          placeholderTextColor={Colors.textMuted}
          maxLength={100}
        />

        <Text style={styles.label}>Wisdom / Story</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={content}
          onChangeText={setContent}
          placeholder="Share the lesson, tradition, or story..."
          placeholderTextColor={Colors.textMuted}
          multiline
          textAlignVertical="top"
        />

        <Text style={styles.label}>Shared by</Text>
        <TextInput
          style={styles.input}
          value={author}
          onChangeText={setAuthor}
          placeholder="e.g., Grandfather Rajan"
          placeholderTextColor={Colors.textMuted}
        />

        <Text style={styles.label}>Era (optional)</Text>
        <TextInput
          style={styles.input}
          value={era}
          onChangeText={setEra}
          placeholder="e.g., 1960s, Pre-independence"
          placeholderTextColor={Colors.textMuted}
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
  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryChip: {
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
  categoryChipActive: {
    borderColor: Colors.gold,
    backgroundColor: Colors.gold + "10",
  },
  categoryText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.textMuted,
  },
  categoryTextActive: {
    color: Colors.gold,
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
