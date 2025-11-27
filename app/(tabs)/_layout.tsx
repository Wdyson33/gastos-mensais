import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Tabs } from "expo-router";
import React from "react";
import { Image } from "react-native";

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
        headerShown: false,
        tabBarButton: HapticTab,
      }}
    >
      {/* Aba principal */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => (
            <Image
              source={require("../../assets/images/home.png")}
              style={{
                width: 28,
                height: 28,
                tintColor: color, // deixa o ícone seguir o tema (ativo/inativo)
              }}
              resizeMode="contain"
            />
          ),
        }}
      />

      {/* Aba de Metas */}
      <Tabs.Screen
        name="metas"
        options={{
          title: "Metas",
          tabBarIcon: ({ color, size }) => (
            <Image
              source={require("../../assets/images/target.png")}
              style={{
                width: size ?? 28,
                height: size ?? 28,
                tintColor: color, // deixa o ícone seguir o tema (ativo/inativo)
              }}
              resizeMode="contain"
            />
          ),
        }}
      />

      {/* Aba de Relatórios */}
      <Tabs.Screen
        name="relatorio"
        options={{
          title: "Relatório",
          tabBarIcon: ({ color }) => (
            <Image
              source={require("../../assets/images/dashboard.png")}
              style={{
                width: 28,
                height: 28,
                tintColor: color, // deixa o ícone seguir o tema (ativo/inativo)
              }}
              resizeMode="contain"
            />
          ),
        }}
      />

      {/* Aba de Dicas Financeiras */}
      <Tabs.Screen
        name="dicas"
        options={{
          title: "Dicas",
          tabBarIcon: ({ color }) => (
            <Image
              source={require("../../assets/images/lamp.png")}
              style={{
                width: 28,
                height: 28,
                tintColor: color, // deixa o ícone seguir o tema (ativo/inativo)
              }}
              resizeMode="contain"
            />
          ),
        }}
      />
    </Tabs>
  );
}
