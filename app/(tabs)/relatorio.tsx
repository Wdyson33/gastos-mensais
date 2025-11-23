// app/(tabs)/relatorio.tsx
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { format, isSameMonth, parseISO, startOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import { LinearGradient } from "expo-linear-gradient";
import React, { useMemo } from "react";
import { Dimensions, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { PieChart } from "react-native-chart-kit";

type Gasto = {
  id: string;
  title: string;
  amount: number;
  dateISO: string;
  category: string;
};

const STORAGE_KEY = "@gastos:items";

export default function RelatoriosScreen() {
  const [items, setItems] = React.useState<Gasto[]>([]);
  const [currentMonth] = React.useState<Date>(startOfMonth(new Date()));

  useFocusEffect(
    React.useCallback(() => {
      (async () => {
        try {
          const raw = await AsyncStorage.getItem(STORAGE_KEY);
          if (raw) setItems(JSON.parse(raw));
        } catch (e) {
          console.warn("Erro ao carregar dados:", e);
        }
      })();
    }, [])
  );

  const monthItems = useMemo(
    () => items.filter((i) => isSameMonth(parseISO(i.dateISO), currentMonth)),
    [items, currentMonth]
  );

  const total = useMemo(
    () => monthItems.reduce((sum, i) => sum + Number(i.amount || 0), 0),
    [monthItems]
  );

  const pieData = useMemo(() => {
    const byCat: Record<string, number> = {};
    monthItems.forEach((item) => {
      byCat[item.category] = (byCat[item.category] || 0) + item.amount;
    });

    const colors = ["#22c55e", "#3b82f6", "#f97316", "#a855f7", "#ef4444"];
    return Object.keys(byCat).map((cat, idx) => ({
      name: cat,
      population: byCat[cat],
      color: colors[idx % colors.length],
      legendFontColor: "#333",
      legendFontSize: 12,
    }));
  }, [monthItems]);

  const monthLabel = format(currentMonth, "MMMM 'de' yyyy", { locale: ptBR });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Cabeçalho com gradiente igual ao Metas */}
        <LinearGradient
          colors={["#0ea5e9", "#059669"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientHeader}
        >
          <Text style={styles.headerTitle}>Relatório Financeiro</Text>
          <Text style={styles.monthLabel}>{monthLabel}</Text>
        </LinearGradient>

        <View style={styles.container}>
          <Text style={styles.title}>Distribuição por categoria</Text>

          {pieData.length > 0 ? (
            <>
              <PieChart
                data={pieData}
                width={Dimensions.get("window").width - 40}
                height={240}
                chartConfig={{
                  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                }}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="20"
                absolute
                style={{ marginTop: 30 }}
              />

              {/* Resumo por categoria */}
              <View style={styles.resumo}>
                <Text style={styles.resumoTitle}>Resumo</Text>
                {pieData.map((cat, idx) => {
                  const percent = ((cat.population / total) * 100).toFixed(1);
                  const icon =
                    cat.name.toLowerCase().includes("aliment") ? "restaurant" :
                    cat.name.toLowerCase().includes("transp") ? "car" :
                    cat.name.toLowerCase().includes("lazer") ? "football" :
                    cat.name.toLowerCase().includes("saúde") ? "medkit" :
                    "cash";

                  return (
                    <View key={idx} style={styles.resumoItem}>
                      <Ionicons name={icon} size={18} color="#0b315a" style={{ marginRight: 6 }} />
                      <Text style={styles.resumoText}>
                        {cat.name}: R$ {cat.population} ({percent}%)
                      </Text>
                    </View>
                  );
                })}
              </View>

              {/* Resumo total */}
              <View style={styles.totalCard}>
                <Text style={styles.totalLabel}>Total de Gastos:</Text>
                <Text style={styles.totalValue}>
                  R$ {total.toFixed(2)}
                </Text>
              </View>
            </>
          ) : (
            <Text style={styles.empty}>Nenhum gasto registrado este mês.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f9fafb" },

  gradientHeader: {
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: "center",
  },

  headerTitle: { fontSize: 22, fontWeight: "800", color: "#fff" },
  monthLabel: { fontSize: 16, color: "#e0f2fe", marginTop: 4 },

  container: { flex: 1, padding: 20, gap: 12 },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0b315a",
    textAlign: "center",
  },

  empty: {
    textAlign: "center",
    color: "#6b7280",
    marginTop: 20,
  },

  resumo: {
    marginTop: 30,
    padding: 15,
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },

  resumoTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
    color: "#0b315a",
    textAlign: "center",
  },

  resumoItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },

  resumoText: { fontSize: 15, color: "#374151" },

  totalCard: {
    marginTop: 24,
    backgroundColor: "#dcfce7",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#059669",
    alignItems: "center",
  },

  totalLabel: {
    fontSize: 16,
    color: "#065f46",
    fontWeight: "600",
  },

  totalValue: {
    fontSize: 22,
    fontWeight: "800",
    color: "#065f46",
    marginTop: 4,
  },
});
