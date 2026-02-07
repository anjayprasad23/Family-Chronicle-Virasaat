import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "@/constants/colors";
import { Fonts } from "@/lib/fonts";
import { FamilyStorage, type FamilyMember } from "@/lib/storage";

export default function MemberDetailScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const { id } = useLocalSearchParams<{ id: string }>();
  const [member, setMember] = useState<FamilyMember | null>(null);

  useEffect(() => {
    (async () => {
      const members = await FamilyStorage.getAll();
      const found = members.find((m) => m.id === id);
      setMember(found || null);
    })();
  }, [id]);

  if (!member) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const generationColors = [
    Colors.primaryDark,
    Colors.primary,
    Colors.accent,
    Colors.gold,
    Colors.success,
  ];

  const color =
    generationColors[member.generation % generationColors.length];

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <LinearGradient
          colors={[color, color + "CC"]}
          style={[styles.heroGradient, { paddingTop: insets.top + webTopInset + 12 }]}
        >
          <Pressable
            onPress={() => router.back()}
            style={[styles.backButton, { top: insets.top + webTopInset + 12 }]}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </Pressable>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>
              {getInitials(member.name)}
            </Text>
          </View>
          <Text style={styles.heroName}>{member.name}</Text>
          <Text style={styles.heroRelation}>{member.relation}</Text>
          <View style={styles.heroBadges}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>
                Gen {member.generation}
              </Text>
            </View>
            {member.isAlive ? (
              <View style={[styles.heroBadge, { backgroundColor: "rgba(74,139,92,0.3)" }]}>
                <Text style={styles.heroBadgeText}>Living</Text>
              </View>
            ) : (
              <View style={[styles.heroBadge, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
                <Text style={styles.heroBadgeText}>Remembered</Text>
              </View>
            )}
          </View>
        </LinearGradient>

        <View style={styles.details}>
          {member.birthYear && (
            <DetailRow
              icon="calendar-outline"
              label="Birth Year"
              value={member.birthYear}
            />
          )}
          {member.birthPlace && (
            <DetailRow
              icon="location-outline"
              label="Birth Place"
              value={member.birthPlace}
            />
          )}
          {member.occupation && (
            <DetailRow
              icon="briefcase-outline"
              label="Occupation"
              value={member.occupation}
            />
          )}
        </View>

        {member.story ? (
          <View style={styles.storySection}>
            <Text style={styles.storyTitle}>Their Story</Text>
            <Text style={styles.storyContent}>{member.story}</Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <Ionicons name={icon as any} size={18} color={Colors.primary} />
      </View>
      <View>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.cream,
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontFamily: Fonts.body,
    fontSize: 16,
    color: Colors.textMuted,
  },
  heroGradient: {
    paddingBottom: 32,
    alignItems: "center",
  },
  backButton: {
    position: "absolute",
    left: 16,
    top: 0,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  avatarLarge: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarLargeText: {
    fontFamily: Fonts.heading,
    fontSize: 32,
    color: "#fff",
  },
  heroName: {
    fontFamily: Fonts.heading,
    fontSize: 28,
    color: "#fff",
  },
  heroRelation: {
    fontFamily: Fonts.body,
    fontSize: 16,
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },
  heroBadges: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  heroBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  heroBadgeText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: "#fff",
  },
  details: {
    padding: 20,
    gap: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: Colors.cardBg,
    padding: 14,
    borderRadius: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.warmGray,
    alignItems: "center",
    justifyContent: "center",
  },
  detailLabel: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
  },
  detailValue: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  storySection: {
    marginHorizontal: 20,
    marginTop: 4,
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    padding: 18,
    borderLeftWidth: 3,
    borderLeftColor: Colors.gold,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  storyTitle: {
    fontFamily: Fonts.headingSemi,
    fontSize: 18,
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  storyContent: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 24,
  },
});
