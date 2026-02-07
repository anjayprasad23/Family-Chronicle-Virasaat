import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect, router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { Fonts } from "@/lib/fonts";
import { WisdomStorage, type WisdomEntry } from "@/lib/storage";

const CATEGORY_ICONS: Record<string, string> = {
  "life-lesson": "school-outline",
  tradition: "flame-outline",
  career: "briefcase-outline",
  innovation: "rocket-outline",
  values: "heart-outline",
  story: "book-outline",
};

const CATEGORY_LABELS: Record<string, string> = {
  "life-lesson": "Life Lesson",
  tradition: "Tradition",
  career: "Career",
  innovation: "Innovation",
  values: "Values",
  story: "Story",
};

export default function WisdomScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const [entries, setEntries] = useState<WisdomEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string | null>(null);

  const loadEntries = useCallback(async () => {
    const data = await WisdomStorage.getAll();
    setEntries(data);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [loadEntries])
  );

  const handleDelete = (id: string) => {
    Alert.alert("Delete Wisdom", "Remove this wisdom entry?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await WisdomStorage.delete(id);
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          loadEntries();
        },
      },
    ]);
  };

  const filtered = filter
    ? entries.filter((e) => e.category === filter)
    : entries;

  const categories = Object.keys(CATEGORY_LABELS);

  const renderEntry = ({ item }: { item: WisdomEntry }) => (
    <Pressable
      onLongPress={() => handleDelete(item.id)}
      style={({ pressed }) => [
        styles.wisdomCard,
        { opacity: pressed ? 0.95 : 1 },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.categoryBadge}>
          <Ionicons
            name={CATEGORY_ICONS[item.category] as any}
            size={14}
            color={Colors.primary}
          />
          <Text style={styles.categoryLabel}>
            {CATEGORY_LABELS[item.category]}
          </Text>
        </View>
        {item.era ? <Text style={styles.era}>{item.era}</Text> : null}
      </View>

      <MaterialCommunityIcons
        name="format-quote-open"
        size={20}
        color={Colors.goldLight}
      />
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.content}>{item.content}</Text>
      <View style={styles.authorRow}>
        <Ionicons name="person-circle" size={18} color={Colors.textMuted} />
        <Text style={styles.author}>{item.author}</Text>
      </View>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View
        style={[styles.header, { paddingTop: insets.top + webTopInset + 12 }]}
      >
        <Text style={styles.headerTitle}>Ancestral Wisdom</Text>
        <Pressable
          onPress={() => router.push("/add-wisdom")}
          style={({ pressed }) => [
            styles.addButton,
            { opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </Pressable>
      </View>

      <View style={styles.filterRow}>
        <Pressable
          onPress={() => setFilter(null)}
          style={[styles.filterChip, !filter && styles.filterChipActive]}
        >
          <Text
            style={[
              styles.filterText,
              !filter && styles.filterTextActive,
            ]}
          >
            All
          </Text>
        </Pressable>
        {categories.map((cat) => (
          <Pressable
            key={cat}
            onPress={() => setFilter(cat === filter ? null : cat)}
            style={[
              styles.filterChip,
              filter === cat && styles.filterChipActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                filter === cat && styles.filterTextActive,
              ]}
            >
              {CATEGORY_LABELS[cat]}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderEntry}
        contentContainerStyle={[
          styles.list,
          filtered.length === 0 && styles.emptyList,
        ]}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="bulb-outline"
                size={48}
                color={Colors.textMuted}
              />
              <Text style={styles.emptyTitle}>
                No wisdom preserved yet
              </Text>
              <Text style={styles.emptyText}>
                Document your ancestors' life lessons, traditions, career
                journeys, and cultural practices.
              </Text>
            </View>
          ) : null
        }
      />
    </View>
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
    paddingBottom: 12,
  },
  headerTitle: {
    fontFamily: Fonts.heading,
    fontSize: 28,
    color: Colors.textPrimary,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 8,
    flexWrap: "wrap",
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.warmGray,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
  },
  filterText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: "#fff",
  },
  list: {
    padding: 20,
    paddingBottom: 100,
  },
  emptyList: {
    flex: 1,
    justifyContent: "center",
  },
  wisdomCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderLeftWidth: 3,
    borderLeftColor: Colors.gold,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.warmGray,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    color: Colors.textSecondary,
  },
  era: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
  },
  title: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 17,
    color: Colors.textPrimary,
    marginTop: 6,
    marginBottom: 4,
  },
  content: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },
  author: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.textMuted,
  },
  emptyState: {
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontFamily: Fonts.headingSemi,
    fontSize: 20,
    color: Colors.textPrimary,
  },
  emptyText: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 20,
  },
});
