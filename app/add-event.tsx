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
import { EventStorage, type LifeEvent } from "@/lib/storage";
import VoiceRecorder from "@/components/VoiceRecorder";

const EVENT_TYPES: {
  key: LifeEvent["category"];
  icon: string;
  label: string;
  color: string;
}[] = [
  { key: "wedding", icon: "heart", label: "Wedding", color: "#C2536A" },
  { key: "birthday", icon: "gift", label: "Birthday", color: "#F0A830" },
  { key: "festival", icon: "sparkles", label: "Festival", color: "#C9A84C" },
  { key: "travel", icon: "airplane", label: "Travel", color: "#6B8EC9" },
  {
    key: "achievement",
    icon: "trophy",
    label: "Achievement",
    color: "#4A8B5C",
  },
  { key: "other", icon: "flag", label: "Other", color: "#8B7B6B" },
];

export default function AddEventScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<LifeEvent["category"]>("wedding");
  const [location, setLocation] = useState("");
  const [dateStr, setDateStr] = useState("");
  const [saving, setSaving] = useState(false);
  const [voiceUri, setVoiceUri] = useState("");

  const canSave = title.trim().length > 0 && description.trim().length > 0;

  const handleSave = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    let parsedDate = new Date().toISOString();
    if (dateStr.trim()) {
      const d = new Date(dateStr.trim());
      if (!isNaN(d.getTime())) {
        parsedDate = d.toISOString();
      } else {
        parsedDate = dateStr.trim();
      }
    }
    await EventStorage.add({
      title: title.trim(),
      description: description.trim(),
      category,
      location: location.trim() || undefined,
      date: parsedDate,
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
        <Text style={styles.headerTitle}>New Life Event</Text>
        <Pressable
          onPress={handleSave}
          disabled={!canSave || saving}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : canSave ? 1 : 0.4 }]}
        >
          <Ionicons name="checkmark" size={28} color={canSave ? Colors.success : Colors.textMuted} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.form}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>Event Type</Text>
        <View style={styles.typeGrid}>
          {EVENT_TYPES.map((t) => (
            <Pressable
              key={t.key}
              onPress={() => {
                setCategory(t.key);
                if (Platform.OS !== "web") Haptics.selectionAsync();
              }}
              style={[
                styles.typeOption,
                category === t.key && {
                  borderColor: t.color,
                  backgroundColor: t.color + "10",
                },
              ]}
            >
              <Ionicons
                name={t.icon as any}
                size={20}
                color={category === t.key ? t.color : Colors.textMuted}
              />
              <Text
                style={[
                  styles.typeLabel,
                  category === t.key && { color: t.color },
                ]}
              >
                {t.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="e.g., Grandparents' 50th Anniversary"
          placeholderTextColor={Colors.textMuted}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Tell the story of this event..."
          placeholderTextColor={Colors.textMuted}
          multiline
          textAlignVertical="top"
        />

        <Text style={styles.label}>Date (optional)</Text>
        <TextInput
          style={styles.input}
          value={dateStr}
          onChangeText={setDateStr}
          placeholder="e.g., 15 August 1995 or 1990"
          placeholderTextColor={Colors.textMuted}
        />

        <Text style={styles.label}>Location (optional)</Text>
        <TextInput
          style={styles.input}
          value={location}
          onChangeText={setLocation}
          placeholder="e.g., Delhi, India"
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
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeOption: {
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
  typeLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.textMuted,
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
    minHeight: 120,
    maxHeight: 250,
  },
});
