import { MaterialIcons } from "@expo/vector-icons"; // 👈 ÍCONES
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { isSameMonth, parseISO, startOfMonth } from "date-fns";
import React, { useMemo } from "react";
import { Dimensions, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { PieChart } from "react-native-chart-kit";

// Tipo gasto igual ao usado na Home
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

  // carregar dados quando a aba abrir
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

  // filtrar os gastos do mês atual
  const monthItems = useMemo(
    () => items.filter((i) => isSameMonth(parseISO(i.dateISO), currentMonth)),
    [items, currentMonth]
  );

  // preparar dados do gráfico de pizza (por categoria)
  const pieData = useMemo(() => {
    const byCat: Record<string, number> = {};
    monthItems.forEach((item) => {
      byCat[item.category] = (byCat[item.category] || 0) + item.amount;
    });

    const colors = ["#ff6384", "#36a2eb", "#ffcd56", "#4bc0c0", "#9966ff"];
    return Object.keys(byCat).map((cat, idx) => ({
      name: cat,
      population: byCat[cat],
      color: colors[idx % colors.length],
      legendFontColor: "#333",
      legendFontSize: 12,
    }));
  }, [monthItems]);

  // total do mês
  const total = useMemo(
    () => monthItems.reduce((sum, i) => sum + i.amount, 0),
    [monthItems]
  );

  // Função para pegar ícone por categoria
  function getCategoryIcon(category: string) {
    switch (category.toLowerCase()) {
      case "alimentação":
        return <MaterialIcons name="restaurant" size={20} color="#0b315a" />;
      case "transporte":
        return <MaterialIcons name="directions-car" size={20} color="#0b315a" />;
      case "saúde":
        return <MaterialIcons name="local-hospital" size={20} color="#0b315a" />;
      case "lazer":
        return <MaterialIcons name="sports-soccer" size={20} color="#0b315a" />;
      default:
        return <MaterialIcons name="category" size={20} color="#0b315a" />;
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Distribuição por categoria</Text>

        {pieData.length > 0 ? (
          <>
            <PieChart
              data={pieData}
              width={Dimensions.get("window").width - 20}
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
                return (
                  <View key={idx} style={styles.resumoItemRow}>
                    {getCategoryIcon(cat.name)}
                    <Text style={styles.resumoItem}>
                      {cat.name}: R$ {cat.population} ({percent}%)
                    </Text>
                  </View>
                );
              })}
            </View>
          </>
        ) : (
          <Text style={styles.empty}>Nenhum gasto registrado este mês.</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, padding: 20 },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 16,
    color: "#0b315a",
    textAlign: "center",
  },
  empty: { textAlign: "center", color: "#6b7280", marginTop: 20 },
  resumo: {
    marginTop: 30,
    padding: 15,
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  resumoTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
    color: "#0b315a",
    textAlign: "center",
  },
  resumoItemRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  resumoItem: {
    fontSize: 16,
    color: "#374151",
  },
});
