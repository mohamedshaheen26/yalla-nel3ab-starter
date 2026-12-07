import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/providers/LanguageProvider";
import type { BusCategory } from "@/lib/busCategories";
import {
  getBusRoundCategories,
  getBusRoundContext,
  getBusRoundResults,
  type BusPlayerResult,
  type BusRoundContext,
} from "@/services/busComplete";

function rankLabel(rank: number, score: number) {
  // A player with no points is not ranked, so a round where nobody scored does
  // not read as a first place.
  if (score === 0) return "من غير نقاط";
  if (rank === 1) return "المركز الأول";
  if (rank === 2) return "المركز الثاني";
  if (rank === 3) return "المركز الثالث";
  return "مشارك";
}

export default function ResultsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { language } = useLanguage();

  const [results, setResults] = useState<BusPlayerResult[]>([]);
  const [roundContext, setRoundContext] = useState<BusRoundContext | null>(
    null,
  );
  const [categories, setCategories] = useState<BusCategory[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadResults = useCallback(async () => {
    try {
      const [resultsData, contextData, categoriesData] = await Promise.all([
        getBusRoundResults(id),
        getBusRoundContext(id),
        getBusRoundCategories(id),
      ]);

      setResults(resultsData);
      setRoundContext(contextData);
      setCategories(categoriesData);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "حدث خطأ أثناء تحميل النتائج",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadResults();

    const channel = supabase
      .channel(`results-${id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "player_answers",
          filter: `round_id=eq.${id}`,
        },
        () => {
          void loadResults();
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [id, loadResults]);

  // العودة للغرفة - لجميع اللاعبين
  const handleBackToRoom = () => {
    if (!roundContext) {
      Toast.show({ type: "error", text1: "خطأ", text2: "تعذر تحديد الغرفة" });
      return;
    }

    router.replace({
      pathname: "/room/[id]",
      params: { id: roundContext.roomId },
    });
  };

  const renderPodiumPlayer = (player: BusPlayerResult, rank: number) => {
    const config = {
      1: {
        color: "#F5B942",
        height: 130,
      },
      2: {
        color: "#A8B2C1",
        height: 105,
      },
      3: {
        color: "#C68A5A",
        height: 85,
      },
    }[rank];

    return (
      <View key={player.userId} style={styles.podiumItem}>
        <MaterialCommunityIcons
          name='medal'
          size={28}
          color={config?.color ?? "#A8B2C1"}
          style={styles.podiumMedal}
        />

        <Text style={styles.podiumName} numberOfLines={1}>
          {player.displayName}
        </Text>

        <Text style={styles.podiumScore}>{player.score}</Text>

        <View
          style={[
            styles.podiumBase,
            {
              height: config?.height,
              backgroundColor: config?.color,
            },
          ]}
        >
          <Text style={styles.podiumRank}>{rank}</Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size='large' color='#16A36A' />
        <Text style={styles.muted}>جاري تحميل النتائج...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>

        <Pressable style={styles.primaryButton} onPress={loadResults}>
          <Text style={styles.actionButtonText}>إعادة المحاولة</Text>
        </Pressable>
      </View>
    );
  }

  // Equal scores share a rank (1, 1, 3 ...) so a tie is not reported as a win.
  const ranks: number[] = [];

  results.forEach((player, index) => {
    ranks.push(
      index > 0 && player.score === results[index - 1].score
        ? ranks[index - 1]
        : index + 1,
    );
  });

  const topScore = results[0]?.score ?? 0;

  // A player who wrote nothing must never win, so a round where nobody scored
  // has no winner at all.
  const hasWinner = topScore > 0;

  const winners = hasWinner
    ? results.filter((player) => player.score === topScore)
    : [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <MaterialCommunityIcons name='trophy' size={52} color='#F5B942' />

        <Text style={styles.heading}>نتائج الجولة</Text>

        <Text style={styles.subtitle}>شوف مين بطل الجولة!</Text>
      </View>

      {results.length > 0 && (
        <>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>عدد اللاعبين</Text>

            <Text style={styles.summaryValue}>{results.length}</Text>
          </View>

          {hasWinner && (
            <View style={styles.podium}>
              {results[1] && results[1].score > 0 &&
                renderPodiumPlayer(results[1], ranks[1])}
              {results[0] && results[0].score > 0 &&
                renderPodiumPlayer(results[0], ranks[0])}
              {results[2] && results[2].score > 0 &&
                renderPodiumPlayer(results[2], ranks[2])}
            </View>
          )}

          <View style={styles.winnerMessage}>
            {!hasWinner ? (
              <Text style={styles.winnerMessageText}>
                محدش جاب نقطة في الجولة دي
              </Text>
            ) : winners.length > 1 ? (
              <>
                <View style={styles.winnerRow}>
                  <MaterialCommunityIcons
                    name='handshake'
                    size={20}
                    color='#12683F'
                  />

                  <Text style={styles.winnerMessageText}>
                    تعادل!{" "}
                    {winners.map((player) => player.displayName).join(" و ")}
                  </Text>
                </View>

                <Text style={styles.winnerScore}>
                  كل واحد حقق {topScore} نقطة
                </Text>
              </>
            ) : (
              <>
                <View style={styles.winnerRow}>
                  <MaterialCommunityIcons
                    name='party-popper'
                    size={20}
                    color='#12683F'
                  />

                  <Text style={styles.winnerMessageText}>
                    مبروك للفائز {results[0].displayName}!
                  </Text>
                </View>

                <Text style={styles.winnerScore}>
                  حقق {results[0].score} نقطة
                </Text>
              </>
            )}
          </View>
        </>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>ترتيب اللاعبين</Text>

        <Text style={styles.playerCount}>{results.length} لاعبين</Text>
      </View>

      {results.map((player, index) => (
        <View key={player.userId} style={styles.playerCard}>
          <View style={styles.playerHeader}>
            <View
              style={[
                styles.rank,
                player.score > 0 && ranks[index] === 1 && styles.firstRank,
              ]}
            >
              <Text style={styles.rankText}>
                {player.score > 0 ? ranks[index] : "—"}
              </Text>
            </View>

            <View style={styles.playerInfo}>
              <Text style={styles.playerName}>{player.displayName}</Text>

              <View style={styles.playerRankRow}>
                {player.score > 0 && ranks[index] === 1 && (
                  <MaterialCommunityIcons
                    name='trophy'
                    size={13}
                    color='#B98A1E'
                  />
                )}

                <Text style={styles.playerRank}>
                  {rankLabel(ranks[index], player.score)}
                </Text>
              </View>
            </View>

            <View style={styles.scoreBox}>
              <Text style={styles.playerScore}>{player.score}</Text>

              <Text style={styles.scoreLabel}>نقطة</Text>
            </View>
          </View>

          <View style={styles.answers}>
            {categories.map((category) => {
              const answer = player.answers[category.id] ?? "";

              const points = player.categoryScores?.[category.id] ?? 0;

              return (
                <View key={category.id} style={styles.answerRow}>
                  <View style={styles.answerInfo}>
                    <Text style={styles.categoryName}>{category.label}</Text>

                    <Text
                      style={[
                        styles.answerText,
                        // A lone dash has no direction of its own, so it would
                        // sit on the wrong side; align the value with the text.
                        { textAlign: language === "ar" ? "right" : "left" },
                      ]}
                    >
                      {answer || "-"}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.pointsBadge,
                      points > 0 ? styles.positivePoints : styles.zeroPoints,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryPoints,
                        points === 0 && styles.zeroPointsText,
                      ]}
                    >
                      {points} نقطة
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ))}

      {results.length === 0 && (
        <View style={styles.emptyCard}>
          <MaterialCommunityIcons
            name='inbox-outline'
            size={40}
            color='#82958A'
          />

          <Text style={styles.empty}>لا توجد إجابات في هذه الجولة.</Text>
        </View>
      )}

      {/* العودة إلى الغرفة */}
      <View style={styles.actionsContainer}>
        <Pressable style={styles.secondaryButton} onPress={handleBackToRoom}>
          <View style={styles.actionButtonRow}>
            <MaterialCommunityIcons name='home' size={18} color='#FFFFFF' />

            <Text style={styles.actionButtonText}>العودة إلى الغرفة</Text>
          </View>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F7F5",
  },
  content: {
    padding: 18,
    paddingBottom: 45,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    padding: 20,
  },
  header: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 22,
  },
  heading: {
    fontSize: 29,
    fontWeight: "900",
    color: "#173D2D",
    marginTop: 8,
  },
  subtitle: {
    color: "#789084",
    marginTop: 7,
    fontSize: 15,
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  summaryLabel: {
    color: "#718578",
    fontWeight: "700",
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: "900",
    color: "#168653",
  },
  podium: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 10,
    marginBottom: 20,
    paddingTop: 12,
  },
  podiumItem: {
    flex: 1,
    alignItems: "center",
  },
  podiumMedal: {
    marginBottom: 7,
  },
  podiumName: {
    fontSize: 12,
    fontWeight: "800",
    color: "#294536",
    marginBottom: 5,
    maxWidth: "100%",
  },
  podiumScore: {
    fontSize: 17,
    fontWeight: "900",
    color: "#173D2D",
    marginBottom: 7,
  },
  podiumBase: {
    width: "100%",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  podiumRank: {
    fontSize: 30,
    fontWeight: "900",
    color: "#FFFFFF",
  },
  winnerMessage: {
    backgroundColor: "#E0F5E9",
    borderRadius: 16,
    padding: 17,
    alignItems: "center",
    marginBottom: 28,
  },
  winnerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  winnerMessageText: {
    color: "#12683F",
    fontSize: 17,
    fontWeight: "900",
  },
  winnerScore: {
    color: "#438466",
    marginTop: 6,
    fontWeight: "700",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: "#173D2D",
  },
  playerCount: {
    color: "#82958A",
    fontSize: 13,
  },
  playerCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 15,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  playerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 15,
  },
  rank: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#EDF1F4",
    justifyContent: "center",
    alignItems: "center",
  },
  firstRank: {
    backgroundColor: "#FFF0C9",
  },
  rankText: {
    fontSize: 18,
    fontWeight: "900",
    color: "#344B3E",
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: "900",
    color: "#203B2C",
  },
  playerRankRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  playerRank: {
    fontSize: 12,
    color: "#82958A",
  },
  scoreBox: {
    backgroundColor: "#E7F6ED",
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 7,
    alignItems: "center",
  },
  playerScore: {
    color: "#13834F",
    fontSize: 20,
    fontWeight: "900",
  },
  scoreLabel: {
    color: "#5D9878",
    fontSize: 10,
  },
  answers: {
    borderTopWidth: 1,
    borderTopColor: "#EDF1EE",
    paddingTop: 6,
  },
  answerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 11,
    paddingHorizontal: 5,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F2F1",
  },
  answerInfo: {
    flex: 1,
    gap: 4,
  },
  categoryName: {
    fontSize: 12,
    color: "#82958A",
  },
  answerText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#253B2E",
  },
  pointsBadge: {
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  positivePoints: {
    backgroundColor: "#E4F6EB",
  },
  zeroPoints: {
    backgroundColor: "#F0F2F3",
  },
  categoryPoints: {
    fontSize: 12,
    fontWeight: "900",
    color: "#168653",
  },
  zeroPointsText: {
    color: "#89948D",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 30,
    alignItems: "center",
  },
  empty: {
    textAlign: "center",
    marginTop: 12,
    color: "#82958A",
  },
  muted: {
    color: "#82958A",
  },
  error: {
    color: "#DC2626",
    textAlign: "center",
  },

  // أزرار النتائج
  actionsContainer: {
    gap: 12,
    marginTop: 12,
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: "#168653",
    borderRadius: 15,
    padding: 17,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
  },
  secondaryButton: {
    backgroundColor: "#294536",
    borderRadius: 15,
    padding: 17,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
  },
  actionButtonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
  },
  disabled: {
    opacity: 0.5,
  },
});
