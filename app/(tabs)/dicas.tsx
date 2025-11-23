// app/(tabs)/dicas.tsx
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useMemo } from "react";
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function DicasScreen() {
  // lista fixa de dicas
  const dicas = useMemo(
    () => [
      {
        id: 1,
        titulo: "Regra 50-30-20",
        texto:
          "Use 50% da renda para necessidades, 30% para desejos e 20% para poupança ou investimentos.",
        icone: "pie-chart-outline",
        cor: "#6366f1",
      },
      {
        id: 2,
        titulo: "Evite parcelamentos longos",
        texto:
          "Compras parceladas aumentam o risco de comprometer a renda futura. Priorize pagamentos à vista com desconto.",
        icone: "card-outline",
        cor: "#8b5cf6",
      },
      {
        id: 3,
        titulo: "Acompanhe os pequenos gastos",
        texto:
          "Café, delivery e pequenas compras somam mais do que parecem. Registre tudo no app para ter clareza real.",
        icone: "cafe-outline",
        cor: "#f59e0b",
      },
      {
        id: 4,
        titulo: "Crie um fundo de emergência",
        texto:
          "Guarde o equivalente a 3 a 6 meses de despesas fixas. Isso evita dívidas em imprevistos.",
        icone: "shield-checkmark-outline",
        cor: "#10b981",
      },
      {
        id: 5,
        titulo: "Reveja assinaturas",
        texto:
          "Serviços mensais esquecidos pesam no orçamento. Verifique o que realmente usa e cancele o resto.",
        icone: "close-circle-outline",
        cor: "#ef4444",
      },
    ],
    []
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Cabeçalho */}
        <LinearGradient
          colors={["#6366f1", "#8b5cf6"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Dicas Financeiras</Text>
          <Text style={styles.headerSubtitle}>
            Pequenas atitudes, grandes resultados 💡
          </Text>
        </LinearGradient>

        {/* Lista de Dicas */}
        <View style={styles.container}>
          {dicas.map((dica) => (
            <View key={dica.id} style={styles.card}>
              <View style={[styles.iconCircle, { backgroundColor: dica.cor }]}>
                <Ionicons name={dica.icone as any} size={22} color="#fff" />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{dica.titulo}</Text>
                <Text style={styles.cardText}>{dica.texto}</Text>
              </View>
            </View>
          ))}

          {/* Botão “Nova Dica” */}
          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={() => alert("Mais dicas em breve!")}
          >
            <Ionicons name="refresh-outline" size={18} color="#fff" />
            <Text style={styles.refreshText}>Gerar nova dica</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f5f3ff" },
  header: {
    paddingVertical: 32,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#fff",
  },
  headerSubtitle: {
    color: "#e0e7ff",
    fontSize: 14,
    marginTop: 4,
  },
  container: { padding: 20, gap: 14 },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#312e81",
    marginBottom: 2,
  },
  cardText: {
    color: "#4b5563",
    fontSize: 14,
    lineHeight: 20,
  },
  refreshBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    backgroundColor: "#4f46e5",
    paddingVertical: 14,
    borderRadius: 10,
    gap: 6,
  },
  refreshText: { color: "#fff", fontWeight: "700" },
});
