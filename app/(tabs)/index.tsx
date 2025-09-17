import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import { addMonths, format, isSameMonth, parseISO, startOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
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

export default function HomeScreen() {
  const [currentMonth, setCurrentMonth] = useState<Date>(startOfMonth(new Date()));
  const [items, setItems] = useState<Gasto[]>([]);
  const [title, setTitle] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [category, setCategory] = useState<string>("Outros");

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setItems(JSON.parse(raw));
      } catch (e) {
        console.warn("Erro ao carregar dados:", e);
      }
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items)).catch(() =>
      console.warn("Erro ao salvar dados")
    );
  }, [items]);

  const monthItems = useMemo(
    () =>
      items
        .filter((i) => isSameMonth(parseISO(i.dateISO), currentMonth))
        .sort((a, b) => (a.dateISO < b.dateISO ? 1 : -1)),
    [items, currentMonth]
  );

  const total = useMemo(
    () => monthItems.reduce((sum, i) => sum + Number(i.amount || 0), 0),
    [monthItems]
  );

  const currency = (n: number) =>
    Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n || 0);

  function handleAdd() {
    const value = String(amount).replace(",", ".").trim();
    const num = Number(value);

    if (!title.trim()) {
      Alert.alert("Descrição obrigatória", "Informe o nome do gasto.");
      return;
    }
    if (isNaN(num) || num <= 0) {
      Alert.alert("Valor inválido", "Informe um valor maior que zero.");
      return;
    }

    const newItem: Gasto = {
      id: String(Date.now()),
      title: title.trim(),
      amount: num,
      dateISO: new Date().toISOString(),
      category,
    };

    setItems((prev) => [newItem, ...prev]);
    setTitle("");
    setAmount("");
    setCategory("Outros");
  }

  function confirmDelete(id: string) {
    Alert.alert("Excluir gasto", "Deseja remover este lançamento?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: () => setItems((prev) => prev.filter((i) => i.id !== id)),
      },
    ]);
  }

  function resetMonth() {
    const label = format(currentMonth, "MMMM 'de' yyyy", { locale: ptBR });

    if (Platform.OS === "web") {
      const ok =
        typeof globalThis !== "undefined" &&
        typeof (globalThis as any).confirm === "function"
          ? (globalThis as any).confirm(`Remover TODOS os lançamentos de ${label}?`)
          : true;

      if (!ok) return;

      setItems((prev) => prev.filter((i) => !isSameMonth(parseISO(i.dateISO), currentMonth)));
      return;
    }

    Alert.alert("Resetar mês", `Remover TODOS os lançamentos de ${label}?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Resetar",
        style: "destructive",
        onPress: () =>
          setItems((prev) => prev.filter((i) => !isSameMonth(parseISO(i.dateISO), currentMonth))),
      },
    ]);
  }

  const prevMonth = () => setCurrentMonth((m) => addMonths(m, -1));
  const nextMonth = () => setCurrentMonth((m) => addMonths(m, 1));
  const monthTitle = format(currentMonth, "MMMM 'de' yyyy", { locale: ptBR });

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.container}>
          <Text style={styles.h1}>Controle de Gastos</Text>

          {/* Navegação de mês */}
          <View style={styles.monthRow}>
            <TouchableOpacity onPress={prevMonth} style={styles.monthBtn}>
              <Text style={styles.monthBtnText}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.monthTitle}>{monthTitle}</Text>
            <TouchableOpacity onPress={nextMonth} style={styles.monthBtn}>
              <Text style={styles.monthBtnText}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Total com imagem */}
          <View style={styles.totalCard}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Image
                source={require("../../assets/images/dinheiro.jpeg")}
                style={{ width: 50, height: 50, resizeMode: "contain" }}
              />
              <View>
                <Text style={styles.totalLabel}>Total do mês</Text>
                <Text style={styles.totalValue}>{currency(total)}</Text>
              </View>
            </View>
          </View>

          {/* Inputs */}
          <View style={styles.inputColumn}>
            <TextInput
              style={styles.input}
              placeholder="Descrição (ex: Mercado)"
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              style={styles.input}
              placeholder="Valor (R$)"
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
            />
            <View style={styles.pickerWrapper}>
              <Picker selectedValue={category} onValueChange={(v) => setCategory(v)} style={styles.picker}>
                <Picker.Item label="Alimentação" value="Alimentação" />
                <Picker.Item label="Transporte" value="Transporte" />
                <Picker.Item label="Lazer" value="Lazer" />
                <Picker.Item label="Saúde" value="Saúde" />
                <Picker.Item label="Outros" value="Outros" />
              </Picker>
            </View>
            <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
              <Text style={styles.addBtnText}>Adicionar</Text>
            </TouchableOpacity>
          </View>

          {/* Lista */}
          <FlatList<Gasto>
            data={monthItems}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingBottom: 36 }}
            ListEmptyComponent={<Text style={styles.empty}>Sem lançamentos neste mês ainda.</Text>}
            renderItem={({ item }) => {
              const dateLabel = format(parseISO(item.dateISO), "d 'de' MMM", { locale: ptBR });
              return (
                <TouchableOpacity
                  onLongPress={() => confirmDelete(item.id)}
                  activeOpacity={0.8}
                  style={styles.card}
                >
                  <View>
                    <Text style={styles.cardTitle}>{item.title} ({item.category})</Text>
                    <Text style={styles.cardSub}>{dateLabel}</Text>
                  </View>
                  <Text style={styles.cardValue}>{currency(item.amount)}</Text>
                </TouchableOpacity>
              );
            }}
          />

          <TouchableOpacity style={styles.resetBtn} onPress={resetMonth}>
            <Text style={styles.resetText}>Resetar mês</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#ffffff" },
  container: { 
    flex: 1, 
    padding: 20, 
    gap: 12,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 40, // 👈 margem adaptável
  },

  h1: { fontSize: 26, fontWeight: "700", color: "#0b315a", marginTop: 4 },

  monthRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
  },
  monthBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#EDF2F7",
    alignItems: "center",
    justifyContent: "center",
  },
  monthBtnText: { fontSize: 22, color: "#0b315a", fontWeight: "700" },
  monthTitle: { fontSize: 18, fontWeight: "600", color: "#1f2937" },

  totalCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  totalLabel: { fontSize: 16, color: "#6b7280" },
  totalValue: { fontSize: 22, fontWeight: "800", color: "#111827" },

  inputColumn: { flexDirection: "column", gap: 10, marginTop: 10 },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    width: "100%",
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
  },
  picker: { width: "100%" },

  addBtn: {
    backgroundColor: "#0b315a",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  addBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: "600", color: "#111827" },
  cardSub: { fontSize: 13, color: "#6b7280", marginTop: 2 },
  cardValue: { fontSize: 16, fontWeight: "700", color: "#b91c1c" },

  resetBtn: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  resetText: { color: "#111827", fontWeight: "700" },
  empty: { textAlign: "center", color: "#6b7280", marginTop: 16 },
});
