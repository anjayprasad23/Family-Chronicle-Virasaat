import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, router } from "expo-router";
import Colors from "@/constants/colors";
import { Fonts } from "@/lib/fonts";
import {
  DiaryStorage,
  FamilyStorage,
  WisdomStorage,
  EventStorage,
  type DiaryEntry,
  type FamilyMember,
  type WisdomEntry,
  type LifeEvent,
} from "@/lib/storage";

const MOOD_ICONS: Record<string, string> = {
  happy: "sunny",
  grateful: "heart",
  reflective: "moon",
  celebratory: "sparkles",
  challenging: "thunderstorm",
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const [diary, setDiary] = useState<DiaryEntry[]>([]);
  const [family, setFamily] = useState<FamilyMember[]>([]);
  const [wisdom, setWisdom] = useState<WisdomEntry[]>([]);
  const [events, setEvents] = useState<LifeEvent[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const [d, f, w, e] = await Promise.all([
      DiaryStorage.getAll(),
      FamilyStorage.getAll(),
      WisdomStorage.getAll(),
      EventStorage.getAll(),
    ]);
    setDiary(d);
    setFamily(f);
    setWisdom(w);
    setEvents(e);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const recentDiary = diary.slice(0, 3);
  const recentWisdom = wisdom.slice(0, 2);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  return (
    <View style={[styles.container]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <LinearGradient
          colors={["#B5651D", "#8B4513", "#6B3410"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + webTopInset + 20 }]}
        >
          <View style={styles.heroContent}>
            <Text style={styles.heroTagline}>Every family has a story</Text>
            <Text style={styles.heroTitle}>Viraasat</Text>
            <Text style={styles.heroSubtitle}>Keep yours alive</Text>
          </View>
          <View style={styles.heroDecor}>
            <View style={styles.heroCircle} />
            <View style={styles.heroCircle2} />
          </View>
        </LinearGradient>

        <View style={styles.statsRow}>
          <StatCard
            icon="book"
            label="Diary"
            count={diary.length}
            color={Colors.primary}
          />
          <StatCard
            icon="people"
            label="Family"
            count={family.length}
            color={Colors.accent}
          />
          <StatCard
            icon="bulb"
            label="Wisdom"
            count={wisdom.length}
            color={Colors.gold}
          />
          <StatCard
            icon="calendar"
            label="Events"
            count={events.length}
            color={Colors.success}
          />
        </View>

        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            <ActionButton
              icon="create-outline"
              label="Write Diary"
              onPress={() => router.push("/add-diary")}
              gradient={["#B5651D", "#D4913D"]}
            />
            <ActionButton
              icon="bulb-outline"
              label="Add Wisdom"
              onPress={() => router.push("/add-wisdom")}
              gradient={["#C9A84C", "#E8D5A0"]}
            />
            <ActionButton
              icon="person-add-outline"
              label="Add Member"
              onPress={() => router.push("/add-member")}
              gradient={["#8B2252", "#C2536A"]}
            />
            <ActionButton
              icon="flag-outline"
              label="Add Event"
              onPress={() => router.push("/add-event")}
              gradient={["#4A8B5C", "#6BAF7D"]}
            />
          </View>
        </View>

        {recentDiary.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Diary</Text>
              <Pressable onPress={() => router.push("/(tabs)/diary")}>
                <Text style={styles.seeAll}>See all</Text>
              </Pressable>
            </View>
            {recentDiary.map((entry) => (
              <View key={entry.id} style={styles.diaryCard}>
                <View style={styles.diaryCardHeader}>
                  <View style={styles.diaryMood}>
                    <Ionicons
                      name={MOOD_ICONS[entry.mood] as any}
                      size={16}
                      color={Colors.primary}
                    />
                  </View>
                  <Text style={styles.diaryDate}>{formatDate(entry.date)}</Text>
                </View>
                <Text style={styles.diaryTitle} numberOfLines={1}>
                  {entry.title}
                </Text>
                <Text style={styles.diaryContent} numberOfLines={2}>
                  {entry.content}
                </Text>
              </View>
            ))}
          </View>
        )}

        {recentWisdom.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Family Wisdom</Text>
              <Pressable onPress={() => router.push("/(tabs)/wisdom")}>
                <Text style={styles.seeAll}>See all</Text>
              </Pressable>
            </View>
            {recentWisdom.map((entry) => (
              <View key={entry.id} style={styles.wisdomCard}>
                <MaterialCommunityIcons
                  name="format-quote-open"
                  size={24}
                  color={Colors.goldLight}
                />
                <Text style={styles.wisdomContent} numberOfLines={3}>
                  {entry.content}
                </Text>
                <Text style={styles.wisdomAuthor}>
                  {entry.author}
                  {entry.era ? ` \u00B7 ${entry.era}` : ""}
                </Text>
              </View>
            ))}
          </View>
        )}

        {diary.length === 0 &&
          family.length === 0 &&
          wisdom.length === 0 &&
          events.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="leaf" size={48} color={Colors.primaryLight} />
              <Text style={styles.emptyTitle}>
                Begin Your Legacy
              </Text>
              <Text style={styles.emptyText}>
                Start by adding family members, writing diary entries, or
                preserving ancestral wisdom. Every story matters.
              </Text>
            </View>
          )}
      </ScrollView>
    </View>
  );
}

function StatCard({
  icon,
  label,
  count,
  color,
}: {
  icon: string;
  label: string;
  count: number;
  color: string;
}) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon as any} size={20} color={color} />
      <Text style={[styles.statCount, { color }]}>{count}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ActionButton({
  icon,
  label,
  onPress,
  gradient,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  gradient: string[];
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.96 : 1 }] },
      ]}
    >
      <LinearGradient
        colors={gradient as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.actionGradient}
      >
        <Ionicons name={icon as any} size={22} color="#fff" />
      </LinearGradient>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.cream,
  },
  hero: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    overflow: "hidden",
    position: "relative",
  },
  heroContent: {
    zIndex: 2,
  },
  heroTagline: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    marginBottom: 4,
  },
  heroTitle: {
    fontFamily: Fonts.heading,
    fontSize: 40,
    color: "#fff",
    letterSpacing: 1,
  },
  heroSubtitle: {
    fontFamily: Fonts.headingRegular,
    fontSize: 18,
    color: "rgba(255,255,255,0.85)",
    marginTop: 4,
  },
  heroDecor: {
    position: "absolute",
    right: -30,
    top: 20,
    zIndex: 1,
  },
  heroCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  heroCircle2: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.05)",
    position: "absolute",
    top: 60,
    left: -40,
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: -20,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    padding: 12,
    alignItems: "center",
    gap: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statCount: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 20,
  },
  statLabel: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textMuted,
  },
  quickActions: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 12,
  },
  actionButton: {
    width: "47%" as any,
    alignItems: "center",
    gap: 8,
  },
  actionGradient: {
    width: "100%",
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 28,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontFamily: Fonts.headingSemi,
    fontSize: 20,
    color: Colors.textPrimary,
  },
  seeAll: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    color: Colors.primary,
  },
  diaryCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  diaryCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  diaryMood: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.warmGray,
    alignItems: "center",
    justifyContent: "center",
  },
  diaryDate: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
  },
  diaryTitle: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  diaryContent: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  wisdomCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.gold,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  wisdomContent: {
    fontFamily: Fonts.headingRegular,
    fontSize: 15,
    color: Colors.textPrimary,
    lineHeight: 22,
    marginTop: 4,
    fontStyle: "italic",
  },
  wisdomAuthor: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 8,
  },
  emptyState: {
    alignItems: "center",
    paddingHorizontal: 40,
    paddingVertical: 48,
    gap: 12,
  },
  emptyTitle: {
    fontFamily: Fonts.headingSemi,
    fontSize: 22,
    color: Colors.textPrimary,
    textAlign: "center",
  },
  emptyText: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
});
