import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

import { categoriesFromPayload } from "@/lib/busCategories";
import {
  finishBusRound,
  getRoundEndMode,
  getBusRound,
  submitBusAnswers,
  subscribeToBusRound,
  type BusAnswers,
  type BusRound,
} from "@/services/busComplete";
import type { RoundEndMode } from "@/services/rooms";
import { colors } from "@/theme";

type SaveStatus = "idle" | "saving" | "saved" | "error";

// Small autosave indicator: shows that answers are being saved, that they are
// saved, or that the last save failed.
export function SaveBadge({ status }: { status: SaveStatus }) {
  if (status === "idle") return null;

  return (
    <View
      style={[
        styles.saveBadge,
        status === "error" && styles.saveBadgeError,
      ]}
    >
      <Text
        style={[
          styles.saveBadgeText,
          status === "saved" && styles.saveBadgeSavedText,
          status === "error" && styles.saveBadgeErrorText,
        ]}
      >
        {status === "saving"
          ? "بيتحفظ…"
          : status === "saved"
            ? "تم الحفظ ✓"
            : "تعذر الحفظ ✕"}
      </Text>
    </View>
  );
}

const emptyAnswers: BusAnswers = {};

export default function BusCompleteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [round, setRound] = useState<BusRound | null>(null);
  const [answers, setAnswers] = useState<BusAnswers>(emptyAnswers);
  const [remaining, setRemaining] = useState(60);
  const [loading, setLoading] = useState(true);
  const [finishing, setFinishing] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  // How this room ends a round: by the timer, by the bus button, or both.
  const [endMode, setEndMode] = useState<RoundEndMode>("both");
  const finishRequested = useRef(false);
  const resultsNavigated = useRef(false);
  const answersRef = useRef<BusAnswers>(emptyAnswers);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadRound = useCallback(async () => {
    try {
      const result = await getBusRound(id);

      // The round carries the categories it is played with, so a room that
      // picked a few only ever asks for those.
      const roundCategories = categoriesFromPayload(result.payload?.categories);

      const nextAnswers: BusAnswers = {};

      roundCategories.forEach((category) => {
        nextAnswers[category.id] = answersRef.current[category.id] ?? "";
      });

      answersRef.current = nextAnswers;
      setAnswers(nextAnswers);
      setRound(result);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "تعذر تحميل الجولة",
        text2: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadRound();

    const unsubscribe = subscribeToBusRound(id, () => {
      void loadRound();
    });

    return unsubscribe;
  }, [id, loadRound]);

  useEffect(() => {
    let active = true;

    void getRoundEndMode(id).then((mode) => {
      if (active) setEndMode(mode);
    });

    return () => {
      active = false;
    };
  }, [id]);

  const isFinished = Boolean(round?.ended_at);

  useEffect(() => {
    if (!isFinished || resultsNavigated.current) return;

    resultsNavigated.current = true;

    router.replace({
      pathname: "/results/[id]",
      params: { id },
    });
  }, [isFinished, id]);

  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  const saveAnswers = useCallback(
    (value: BusAnswers) => {
      const task = saveQueue.current
        .then(() => {
          setSaveStatus("saving");

          return submitBusAnswers(id, value);
        })
        .then(() => {
          setSaveStatus("saved");
        })
        .catch((error) => {
          setSaveStatus("error");

          throw error;
        });

      saveQueue.current = task.catch(() => {});

      return task;
    },
    [id],
  );

  const handleFinish = useCallback(async () => {
    if (finishRequested.current || isFinished) return;

    finishRequested.current = true;
    setFinishing(true);

    try {
      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current);
        autoSaveTimer.current = null;
      }

      // Wait for any previous auto-save operation
      await saveQueue.current;

      // Save the latest answers before finishing
      await saveAnswers(answersRef.current);

      // Finish the round
      await finishBusRound(id);

      await loadRound();
    } catch (error) {
      finishRequested.current = false;

      Toast.show({
        type: "error",
        text1: "تعذر إنهاء الجولة",
        text2:
          error instanceof Error
            ? error.message
            : "تعذر حفظ الإجابات أو إنهاء الجولة",
        visibilityTime: 4000,
      });
    } finally {
      setFinishing(false);
    }
  }, [id, isFinished, saveAnswers, loadRound]);

  useEffect(() => {
    if (!round || isFinished) return;

    const duration = round.payload.duration_seconds || 60;
    const startedAt = new Date(round.started_at).getTime();

    const updateTimer = () => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const nextRemaining = Math.max(0, duration - elapsed);

      setRemaining(nextRemaining);

      // In "bus" mode the countdown never ends the round by itself.
      if (nextRemaining <= 0 && endMode !== "bus") {
        void handleFinish();
      }
    };

    updateTimer();

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [round, isFinished, handleFinish, endMode]);

  const handleChange = (category: string, value: string) => {
    const updatedAnswers = {
      ...answersRef.current,
      [category]: value,
    };

    answersRef.current = updatedAnswers;
    setAnswers(updatedAnswers);

    if (autoSaveTimer.current) {
      clearTimeout(autoSaveTimer.current);
    }

    autoSaveTimer.current = setTimeout(() => {
      void saveAnswers(answersRef.current).catch((error) => {
        console.error("Auto save failed:", error);
      });
    }, 700);
  };

  useEffect(() => {
    return () => {
      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current);
      }
    };
  }, []);

  if (loading || !round) {
    return (
      <View style={styles.center}>
        {loading && <ActivityIndicator size='large' color={colors.primary} />}
        <Text style={styles.muted}>
          {loading ? "جاري تحميل الجولة..." : "تعذر العثور على الجولة"}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headingRow}>
        <MaterialCommunityIcons name='bus' size={24} color={colors.primary} />

        <Text style={styles.heading}>أتوبيس كومبليت</Text>
      </View>

      <View style={styles.letterCard}>
        <Text style={styles.muted}>الحرف المطلوب</Text>
        <Text style={styles.letter}>{round.payload.letter}</Text>
        <Text style={styles.muted}>
          الجولة رقم {round.round_position ?? round.round_number}
        </Text>
      </View>

      {!isFinished && <SaveBadge status={saveStatus} />}

      {endMode !== "bus" && (
        <View style={styles.timerCard}>
          <Text style={styles.timerLabel}>
            {isFinished ? "انتهت الجولة" : "الوقت المتبقي"}
          </Text>
          <Text style={styles.timer}>
            {isFinished ? "00:00" : `00:${String(remaining).padStart(2, "0")}`}
          </Text>

          {endMode === "timer" && !isFinished && (
            <Text style={styles.timerHint}>
              الجولة بتخلص لما الوقت يخلص
            </Text>
          )}
        </View>
      )}

      <Text style={styles.sectionTitle}>اكتب إجاباتك</Text>

      {categoriesFromPayload(round.payload?.categories).map((category) => (
        <View key={category.id} style={styles.inputCard}>
          <Text style={styles.inputLabel}>{category.label}</Text>

          <TextInput
            value={answers[category.id]}
            onChangeText={(value) => handleChange(category.id, value)}
            editable={!isFinished}
            placeholder={`اكتب ${category.label} بحرف ${round.payload.letter}`}
            placeholderTextColor={colors.muted}
            style={styles.input}
            textAlign='right'
          />
        </View>
      ))}

      {!isFinished ? (
        endMode !== "timer" && (
          <Pressable
            style={[styles.finishButton, finishing && styles.disabled]}
            onPress={handleFinish}
            disabled={finishing}
          >
            {finishing ? (
              <ActivityIndicator color='#fff' />
            ) : (
              <View style={styles.finishButtonRow}>
                <MaterialCommunityIcons name='bus' size={18} color='#FFFFFF' />

                <Text style={styles.buttonText}>أتوبيس كومبليت!</Text>
              </View>
            )}
          </Pressable>
        )
      ) : (
        <View style={styles.finishedCard}>
          <Text style={styles.finishedText}>
            انتهت الجولة! انتظر مرحلة حساب النقاط.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 18,
    paddingBottom: 40,
    gap: 14,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
    gap: 12,
  },
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 18,
  },
  heading: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "900",
    textAlign: "center",
  },
  letterCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    padding: 18,
    gap: 6,
  },
  letter: {
    color: colors.primary,
    fontSize: 64,
    fontWeight: "900",
  },
  muted: {
    color: colors.muted,
    textAlign: "center",
  },
  timerCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  timerLabel: {
    color: colors.muted,
    fontWeight: "700",
  },
  timer: {
    color: colors.primary,
    fontSize: 36,
    fontWeight: "900",
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
    marginTop: 8,
  },
  inputCard: {
    backgroundColor: colors.surface,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  inputLabel: {
    color: colors.text,
    fontWeight: "800",
  },
  input: {
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  finishButton: {
    backgroundColor: "#dc2626",
    padding: 17,
    borderRadius: 14,
    alignItems: "center",
  },
  timerHint: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 6,
    textAlign: "center",
  },
  finishButtonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 16,
  },
  saveBadge: {
    alignSelf: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  saveBadgeError: {
    borderColor: "#7F1D1D",
  },
  saveBadgeText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  saveBadgeSavedText: {
    color: colors.primary,
  },
  saveBadgeErrorText: {
    color: "#f87171",
  },
  disabled: {
    opacity: 0.5,
  },
  finishedCard: {
    backgroundColor: colors.surface,
    padding: 18,
    borderRadius: 14,
  },
  finishedText: {
    color: colors.primary,
    fontWeight: "900",
    textAlign: "center",
  },
});
