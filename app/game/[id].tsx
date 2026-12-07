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

import {
  BUS_CATEGORIES,
  finishBusRound,
  getBusRound,
  submitBusAnswers,
  subscribeToBusRound,
  type BusAnswers,
  type BusRound,
} from "@/services/busComplete";
import { colors } from "@/theme";

const emptyAnswers: BusAnswers = {
  boy: "",
  girl: "",
  animal: "",
  plant: "",
  object: "",
  country: "",
  food: "",
  job: "",
};

export default function BusCompleteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [round, setRound] = useState<BusRound | null>(null);
  const [answers, setAnswers] = useState<BusAnswers>(emptyAnswers);
  const [remaining, setRemaining] = useState(60);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const finishRequested = useRef(false);
  const resultsNavigated = useRef(false);
  const answersRef = useRef<BusAnswers>(emptyAnswers);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadRound = useCallback(async () => {
    try {
      const result = await getBusRound(id);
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
      const task = saveQueue.current.then(() => submitBusAnswers(id, value));

      saveQueue.current = task.catch(() => {});

      return task;
    },
    [id],
  );

  const handleFinish = useCallback(async () => {
    if (finishRequested.current || isFinished || saving) return;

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
  }, [id, isFinished, saving, saveAnswers, loadRound]);

  useEffect(() => {
    if (!round || isFinished) return;

    const duration = round.payload.duration_seconds || 60;
    const startedAt = new Date(round.started_at).getTime();

    const updateTimer = () => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const nextRemaining = Math.max(0, duration - elapsed);

      setRemaining(nextRemaining);

      if (nextRemaining <= 0) {
        void handleFinish();
      }
    };

    updateTimer();

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [round, isFinished, handleFinish]);

  const handleChange = (category: keyof BusAnswers, value: string) => {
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

  const handleSubmit = async () => {
    if (isFinished || saving || finishing) return;

    try {
      setSaving(true);

      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current);
        autoSaveTimer.current = null;
      }

      await saveAnswers(answersRef.current);

      Toast.show({
        type: "success",
        text1: "تم حفظ الإجابات",
        text2: "إجاباتك اتحفظت، كمّل أو دوس أتوبيس كومبليت",
        visibilityTime: 1800,
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "تعذر حفظ الإجابات",
        text2: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setSaving(false);
    }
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
      <Text style={styles.heading}>أتوبيس كومبليت 🚌</Text>

      <View style={styles.letterCard}>
        <Text style={styles.muted}>الحرف المطلوب</Text>
        <Text style={styles.letter}>{round.payload.letter}</Text>
        <Text style={styles.muted}>
          الجولة رقم {round.round_position ?? round.round_number}
        </Text>
      </View>

      <View style={styles.timerCard}>
        <Text style={styles.timerLabel}>
          {isFinished ? "انتهت الجولة" : "الوقت المتبقي"}
        </Text>
        <Text style={styles.timer}>
          {isFinished ? "00:00" : `00:${String(remaining).padStart(2, "0")}`}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>اكتب إجاباتك</Text>

      {BUS_CATEGORIES.map((category) => (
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
        <>
          <Pressable
            style={[styles.saveButton, saving && styles.disabled]}
            onPress={handleSubmit}
            disabled={saving || finishing}
          >
            {saving ? (
              <ActivityIndicator color='#fff' />
            ) : (
              <Text style={styles.buttonText}>حفظ الإجابات</Text>
            )}
          </Pressable>

          <Pressable
            style={[styles.finishButton, finishing && styles.disabled]}
            onPress={handleFinish}
            disabled={finishing || saving}
          >
            {finishing ? (
              <ActivityIndicator color='#fff' />
            ) : (
              <Text style={styles.buttonText}>🚌 أتوبيس كومبليت!</Text>
            )}
          </Pressable>
        </>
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
  heading: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 18,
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
  saveButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  finishButton: {
    backgroundColor: "#dc2626",
    padding: 17,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 16,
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
