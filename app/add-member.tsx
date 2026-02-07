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
import { FamilyStorage } from "@/lib/storage";

const RELATIONS = [
  "Self",
  "Father",
  "Mother",
  "Grandfather",
  "Grandmother",
  "Brother",
  "Sister",
  "Son",
  "Daughter",
  "Uncle",
  "Aunt",
  "Cousin",
  "Spouse",
  "Other",
];

export default function AddMemberScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [birthPlace, setBirthPlace] = useState("");
  const [occupation, setOccupation] = useState("");
  const [story, setStory] = useState("");
  const [generation, setGeneration] = useState("1");
  const [isAlive, setIsAlive] = useState(true);
  const [saving, setSaving] = useState(false);

  const canSave = name.trim().length > 0 && relation.length > 0;

  const handleSave = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await FamilyStorage.add({
      name: name.trim(),
      relation,
      birthYear: birthYear.trim() || undefined,
      birthPlace: birthPlace.trim() || undefined,
      occupation: occupation.trim() || undefined,
      story: story.trim() || undefined,
      isAlive,
      generation: parseInt(generation) || 1,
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
        <Text style={styles.headerTitle}>Add Family Member</Text>
        <Pressable
          onPress={handleSave}
          disabled={!canSave || saving}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : canSave ? 1 : 0.4 }]}
        >
          <Ionicons name="checkmark" size={28} color={canSave ? Colors.accent : Colors.textMuted} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.form}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Full name"
          placeholderTextColor={Colors.textMuted}
        />

        <Text style={styles.label}>Relation</Text>
        <View style={styles.relationGrid}>
          {RELATIONS.map((r) => (
            <Pressable
              key={r}
              onPress={() => {
                setRelation(r);
                if (Platform.OS !== "web") Haptics.selectionAsync();
              }}
              style={[
                styles.relationChip,
                relation === r && styles.relationChipActive,
              ]}
            >
              <Text
                style={[
                  styles.relationText,
                  relation === r && styles.relationTextActive,
                ]}
              >
                {r}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Generation</Text>
        <View style={styles.genRow}>
          {["1", "2", "3", "4", "5"].map((g) => (
            <Pressable
              key={g}
              onPress={() => {
                setGeneration(g);
                if (Platform.OS !== "web") Haptics.selectionAsync();
              }}
              style={[
                styles.genOption,
                generation === g && styles.genOptionActive,
              ]}
            >
              <Text
                style={[
                  styles.genText,
                  generation === g && styles.genTextActive,
                ]}
              >
                {g}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={() => setIsAlive(!isAlive)}
          style={styles.toggleRow}
        >
          <Text style={styles.toggleLabel}>Living</Text>
          <Ionicons
            name={isAlive ? "checkmark-circle" : "ellipse-outline"}
            size={24}
            color={isAlive ? Colors.success : Colors.textMuted}
          />
        </Pressable>

        <Text style={styles.label}>Birth Year (optional)</Text>
        <TextInput
          style={styles.input}
          value={birthYear}
          onChangeText={setBirthYear}
          placeholder="e.g., 1945"
          placeholderTextColor={Colors.textMuted}
          keyboardType="numeric"
          maxLength={4}
        />

        <Text style={styles.label}>Birth Place (optional)</Text>
        <TextInput
          style={styles.input}
          value={birthPlace}
          onChangeText={setBirthPlace}
          placeholder="e.g., Varanasi, UP"
          placeholderTextColor={Colors.textMuted}
        />

        <Text style={styles.label}>Occupation (optional)</Text>
        <TextInput
          style={styles.input}
          value={occupation}
          onChangeText={setOccupation}
          placeholder="e.g., Teacher, Farmer"
          placeholderTextColor={Colors.textMuted}
        />

        <Text style={styles.label}>Their Story (optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={story}
          onChangeText={setStory}
          placeholder="Share their life journey, struggles, achievements..."
          placeholderTextColor={Colors.textMuted}
          multiline
          textAlignVertical="top"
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
  relationGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  relationChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: Colors.warmGray,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  relationChipActive: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accent + "10",
  },
  relationText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.textMuted,
  },
  relationTextActive: {
    color: Colors.accent,
  },
  genRow: {
    flexDirection: "row",
    gap: 10,
  },
  genOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.warmGray,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  genOptionActive: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accent + "10",
  },
  genText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 16,
    color: Colors.textMuted,
  },
  genTextActive: {
    color: Colors.accent,
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: Colors.cardBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  toggleLabel: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 15,
    color: Colors.textPrimary,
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
