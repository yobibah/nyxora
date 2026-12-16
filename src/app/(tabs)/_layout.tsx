import TabBar from "@/components/ui/tabBar";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { ComponentProps } from "react";
import { ColorValue } from "react-native";

type IconName = ComponentProps<typeof Ionicons>["name"];
type TabIconProps = { focused: boolean; color: ColorValue; size: number };

// Icône pleine quand l'onglet est actif, en contour sinon.
const tabIcon =
  (active: IconName, inactive: IconName) =>
  ({ focused, color, size }: TabIconProps) => (
    <Ionicons
      name={focused ? active : inactive}
      size={size}
      color={color as string}
    />
  );

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: "shift",
      }}
    >
      <Tabs.Screen
        name="message"
        options={{
          title: "Messages",
          tabBarIcon: tabIcon("chatbubbles", "chatbubbles-outline"),
        }}
      />
      <Tabs.Screen
        name="appel"
        options={{
          title: "Appels",
          tabBarIcon: tabIcon("call", "call-outline"),
        }}
      />
      <Tabs.Screen
        name="contact"
        options={{
          title: "Contacts",
          tabBarIcon: tabIcon("people", "people-outline"),
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: "Profil",
          tabBarIcon: tabIcon("person-circle", "person-circle-outline"),
        }}
      />
    </Tabs>
  );
}
