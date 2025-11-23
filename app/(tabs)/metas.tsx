import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import {
  addMonths,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Gasto = {
  id: string;
  title: string;
  amount: number;
  dateISO: string;
  category: string;
};

const STORAGE_KEY = "@gastos:items";
const META_PREFIX = "@gastos:meta";

export default function MetasScreen() {
  const [currentMonth, setCurrentMonth] = React.useState<Date>(
    startOfMonth(new Date())
  );

  const [items, setItems] = React.useState<Gasto[]>([]);
  const [metaInput, setMetaInput] = React.useState<string>("");
  const [metaAtual, setMetaAtual] = React.useState<number>(0);

  const chaveMeta = React.useMemo(
    () => `${META_PREFIX}:${format(currentMonth, "yyyy-MM")}`,
    [currentMonth]
  );

  useFocusEffect(
    React.useCallback(() => {
      (async () => {
        try {
          const raw = await AsyncStorage.getItem(STORAGE_KEY);
          if (raw) setItems(JSON.parse(raw));
        } catch {}
        try {
          const rawMeta = await AsyncStorage.getItem(chaveMeta);
          const val = rawMeta ? Number(rawMeta) : 0;
          setMetaAtual(val);
          setMetaInput(val > 0 ? String(val) : "");
        } catch {}
      })();
    }, [chaveMeta])
  );

  const monthItems = React.useMemo(
    () => items.filter((i) => isSameMonth(parseISO(i.dateISO), currentMonth)),
    [items, currentMonth]
  );

  const gastoTotal = React.useMemo(
    () => monthItems.reduce((s, i) => s + Number(i.amount || 0), 0),
    [monthItems]
  );

  const restante = Math.max(0, metaAtual - gastoTotal);
  const estouro = Math.max(0, gastoTotal - metaAtual);
  const progresso = metaAtual > 0 ? Math.min(1, gastoTotal / metaAtual) : 0;

  const monthLabel = format(currentMonth, "MMMM 'de' yyyy", { locale: ptBR });

  function prevMonth() {
    setCurrentMonth((m) => addMonths(m, -1));
  }
  function nextMonth() {
    setCurrentMonth((m) => addMonths(m, 1));
  }

  function currency(n: number) {
    return Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(n || 0);
  }

  async function salvarMeta() {
    const valor = Number(String(metaInput).replace(",", "."));
    if (isNaN(valor) || valor <= 0) {
      Alert.alert("Valor inválido", "Informe uma meta mensal maior que zero.");
      return;
    }
    await AsyncStorage.setItem(chaveMeta, String(valor));
    setMetaAtual(valor);
    Alert.alert(
      "Meta salva",
      `Meta de ${currency(valor)} definida para ${monthLabel}.`
    );
  }

  async function limparMeta() {
    await AsyncStorage.removeItem(chaveMeta);
    setMetaAtual(0);
    setMetaInput("");
    Alert.alert("Meta removida", `A meta de ${monthLabel} foi apagada.`);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          {/* Cabeçalho com gradiente moderno */}
          <LinearGradient
            colors={["#6366f1", "#8b5cf6"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientHeader}
          >
            <View style={styles.headerTop}>
              <TouchableOpacity style={styles.iconBtn} onPress={prevMonth}>
                <Ionicons name="chevron-back" size={18} color="#fff" />
              </TouchableOpacity>

              <Text style={styles.headerTitle}>Metas Mensais</Text>

              <TouchableOpacity style={styles.iconBtn} onPress={nextMonth}>
                <Ionicons name="chevron-forward" size={18} color="#fff" />
              </TouchableOpacity>
            </View>

            <Text style={styles.monthTitle}>{monthLabel}</Text>
          </LinearGradient>

          <View style={styles.container}>
            {/* Cartões */}
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Gasto no mês</Text>
              <Text style={styles.cardValue}>{currency(gastoTotal)}</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardLabel}>Meta do mês</Text>
              <Text style={styles.cardValue}>
                {metaAtual > 0 ? currency(metaAtual) : "—"}
              </Text>

              {/* Barra de progresso */}
              <View style={styles.progressWrap}>
                <View style={styles.progressTrack} />
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${progresso * 100}%`,
                      backgroundColor: estouro > 0 ? "#dc2626" : "#4f46e5",
                    },
                  ]}
                />
              </View>

              <Text style={styles.progressInfo}>
                {metaAtual > 0
                  ? estouro > 0
                    ? `⚠️ Ultrapassou a meta em ${currency(estouro)}`
                    : `Falta ${currency(restante)} para atingir a meta`
                  : "Defina uma meta para acompanhar o progresso"}
              </Text>
            </View>

            {/* Formulário */}
            <View style={styles.form}>
              <Text style={styles.inputLabel}>Definir meta (R$)</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 1500"
                keyboardType="decimal-pad"
                value={metaInput}
                onChangeText={setMetaInput}
              />

              <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.saveBtn} onPress={salvarMeta}>
                  <Text style={styles.saveText}>Salvar meta</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.clearBtn}
                  onPress={limparMeta}
                  disabled={metaAtual <= 0}
                >
                  <Text style={styles.clearText}>Limpar</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Dica */}
            <View style={styles.tip}>
              <Ionicons
                name="information-circle-outline"
                size={18}
                color="#4338ca"
              />
              <Text style={styles.tipText}>
                A meta é salva por mês (ex.: 2025-11). Ao trocar o mês nas setas,
                você pode definir metas diferentes para cada período.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f5f3ff" },

  gradientHeader: {
    paddingVertical: 28,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: "center",
  },

  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    textAlign: "center",
  },

  monthTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ede9fe",
    marginTop: 6,
  },

  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#4f46e5",
    alignItems: "center",
    justifyContent: "center",
  },

  container: { flex: 1, padding: 20, gap: 12 },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#d1d5db",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  cardLabel: { fontSize: 14, color: "#6b7280", marginBottom: 4 },
  cardValue: { fontSize: 22, fontWeight: "800", color: "#312e81" },

  progressWrap: { marginTop: 12, height: 10, position: "relative" },

  progressTrack: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "#e5e7eb",
    borderRadius: 10,
  },

  progressFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 10,
  },

  progressInfo: {
    marginTop: 8,
    color: "#4338ca",
    fontWeight: "500",
  },

  form: { marginTop: 6, gap: 8 },
  inputLabel: { fontSize: 14, color: "#374151" },

  input: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },

  actionsRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    marginTop: 4,
  },

  saveBtn: {
    backgroundColor: "#4f46e5",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
  },

  saveText: { color: "#fff", fontWeight: "700" },

  clearBtn: {
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
  },

  clearText: { color: "#111827", fontWeight: "700" },

  tip: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#ddd6fe",
    borderWidth: 1,
    borderColor: "#8b5cf6",
    marginTop: 6,
  },

  tipText: { flex: 1, color: "#312e81" },
});
