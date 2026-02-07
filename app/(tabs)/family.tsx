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
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { Fonts } from "@/lib/fonts";
import {
  FamilyStorage,
  EventStorage,
  type FamilyMember,
  type LifeEvent,
} from "@/lib/storage";

const EVENT_ICONS: Record<string, string> = {
  wedding: "heart",
  birthday: "gift",
  festival: "sparkles",
  travel: "airplane",
  achievement: "trophy",
  other: "flag",
};

const EVENT_COLORS: Record<string, string> = {
  wedding: "#C2536A",
  birthday: "#F0A830",
  festival: "#C9A84C",
  travel: "#6B8EC9",
  achievement: "#4A8B5C",
  other: "#8B7B6B",
};

type Tab = "members" | "events";

export default function FamilyScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const [tab, setTab] = useState<Tab>("members");
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [events, setEvents] = useState<LifeEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    const [m, e] = await Promise.all([
      FamilyStorage.getAll(),
      EventStorage.getAll(),
    ]);
    setMembers(m);
    setEvents(e);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleDeleteMember = (id: string) => {
    Alert.alert("Remove Member", "Remove this family member?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          await FamilyStorage.delete(id);
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          loadData();
        },
      },
    ]);
  };

  const handleDeleteEvent = (id: string) => {
    Alert.alert("Delete Event", "Remove this life event?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await EventStorage.delete(id);
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          loadData();
        },
      },
    ]);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const generationColors = [
    Colors.primaryDark,
    Colors.primary,
    Colors.accent,
    Colors.gold,
    Colors.success,
  ];

  const renderMember = ({ item }: { item: FamilyMember }) => (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/member-detail",
          params: { id: item.id },
        })
      }
      onLongPress={() => handleDeleteMember(item.id)}
      style={({ pressed }) => [
        styles.memberCard,
        { opacity: pressed ? 0.92 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
      ]}
    >
      <LinearGradient
        colors={[
          generationColors[item.generation % generationColors.length],
          generationColors[item.generation % generationColors.length] + "CC",
        ]}
        style={styles.avatar}
      >
        <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
      </LinearGradient>
      <View style={styles.memberInfo}>
        <Text style={styles.memberName}>{item.name}</Text>
        <Text style={styles.memberRelation}>{item.relation}</Text>
        {item.occupation ? (
          <Text style={styles.memberOccupation}>{item.occupation}</Text>
        ) : null}
      </View>
      <View style={styles.memberRight}>
        <View
          style={[
            styles.genBadge,
            {
              backgroundColor:
                generationColors[item.generation % generationColors.length] +
                "18",
            },
          ]}
        >
          <Text
            style={[
              styles.genText,
              {
                color:
                  generationColors[item.generation % generationColors.length],
              },
            ]}
          >
            Gen {item.generation}
          </Text>
        </View>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={Colors.textMuted}
        />
      </View>
    </Pressable>
  );

  const renderEvent = ({ item }: { item: LifeEvent }) => (
    <Pressable
      onLongPress={() => handleDeleteEvent(item.id)}
      style={({ pressed }) => [
        styles.eventCard,
        { opacity: pressed ? 0.95 : 1 },
      ]}
    >
      <View style={styles.timelineLine}>
        <View
          style={[
            styles.timelineDot,
            { backgroundColor: EVENT_COLORS[item.category] },
          ]}
        >
          <Ionicons
            name={EVENT_ICONS[item.category] as any}
            size={14}
            color="#fff"
          />
        </View>
      </View>
      <View style={styles.eventContent}>
        <Text style={styles.eventDate}>{formatDate(item.date)}</Text>
        <Text style={styles.eventTitle}>{item.title}</Text>
        <Text style={styles.eventDescription} numberOfLines={2}>
          {item.description}
        </Text>
        {item.location ? (
          <View style={styles.locationRow}>
            <Ionicons
              name="location-outline"
              size={12}
              color={Colors.textMuted}
            />
            <Text style={styles.locationText}>{item.location}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View
        style={[styles.header, { paddingTop: insets.top + webTopInset + 12 }]}
      >
        <Text style={styles.headerTitle}>Family</Text>
        <Pressable
          onPress={() =>
            router.push(tab === "members" ? "/add-member" : "/add-event")
          }
          style={({ pressed }) => [
            styles.addButton,
            { opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </Pressable>
      </View>

      <View style={styles.tabRow}>
        <Pressable
          onPress={() => setTab("members")}
          style={[styles.tab, tab === "members" && styles.tabActive]}
        >
          <Ionicons
            name="people"
            size={16}
            color={tab === "members" ? Colors.primary : Colors.textMuted}
          />
          <Text
            style={[
              styles.tabText,
              tab === "members" && styles.tabTextActive,
            ]}
          >
            Members ({members.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab("events")}
          style={[styles.tab, tab === "events" && styles.tabActive]}
        >
          <Ionicons
            name="calendar"
            size={16}
            color={tab === "events" ? Colors.primary : Colors.textMuted}
          />
          <Text
            style={[
              styles.tabText,
              tab === "events" && styles.tabTextActive,
            ]}
          >
            Events ({events.length})
          </Text>
        </Pressable>
      </View>

      {tab === "members" ? (
        <FlatList
          data={members}
          keyExtractor={(item) => item.id}
          renderItem={renderMember}
          contentContainerStyle={[
            styles.list,
            members.length === 0 && styles.emptyList,
          ]}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyState}>
                <Ionicons
                  name="people-outline"
                  size={48}
                  color={Colors.textMuted}
                />
                <Text style={styles.emptyTitle}>No family members</Text>
                <Text style={styles.emptyText}>
                  Add your family members to build your family tree and preserve
                  their stories.
                </Text>
              </View>
            ) : null
          }
        />
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={renderEvent}
          contentContainerStyle={[
            styles.list,
            events.length === 0 && styles.emptyList,
          ]}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyState}>
                <Ionicons
                  name="calendar-outline"
                  size={48}
                  color={Colors.textMuted}
                />
                <Text style={styles.emptyTitle}>No life events</Text>
                <Text style={styles.emptyText}>
                  Record your family's weddings, festivals, birthdays, and
                  important milestones.
                </Text>
              </View>
            ) : null
          }
        />
      )}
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
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  tabRow: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: Colors.warmGray,
    borderRadius: 12,
    padding: 3,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  tabActive: {
    backgroundColor: Colors.cardBg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 1,
  },
  tabText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    color: Colors.textMuted,
  },
  tabTextActive: {
    color: Colors.primary,
  },
  list: {
    padding: 20,
    paddingBottom: 100,
  },
  emptyList: {
    flex: 1,
    justifyContent: "center",
  },
  memberCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 16,
    color: "#fff",
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  memberRelation: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  memberOccupation: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  memberRight: {
    alignItems: "flex-end",
    gap: 6,
  },
  genBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  genText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
  },
  eventCard: {
    flexDirection: "row",
    marginBottom: 4,
    gap: 12,
  },
  timelineLine: {
    alignItems: "center",
    width: 32,
    paddingTop: 2,
  },
  timelineDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  eventContent: {
    flex: 1,
    backgroundColor: Colors.cardBg,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  eventDate: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: 2,
  },
  eventTitle: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  eventDescription: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginTop: 4,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
  },
  locationText: {
    fontFamily: Fonts.body,
    fontSize: 12,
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
