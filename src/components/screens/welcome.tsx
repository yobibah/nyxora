import { router } from "expo-router";
import { View, Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import AuthHeader from "../ui/headers/auth/authHeader";
import WelcomeChat from "../ui/welcomeChat";
import FeatureCarousel from "../ui/featureCarousel";

export default function Welcome() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <View className="flex-1 px-6">
        <AuthHeader />

        <WelcomeChat />

        <View className="mb-4">
          <FeatureCarousel />
        </View>

        <View className="mb-6 items-center">
          <Text className="font-bold text-[30px]">Vos échanges.</Text>
          <Animated.View entering={FadeInDown.duration(500)}>
            <Text className="font-bold text-red-700 text-[30px]">
              Votre liberté.
            </Text>
          </Animated.View>
        </View>

        <View className="w-full max-w-[500px] gap-3 self-center pb-4">
          <TouchableOpacity
            onPress={() =>
              router.navigate({
                pathname: "/(auth)/login",
                params: {
                  value: "inscription",
                },
              })
            }
            className="items-center rounded-2xl bg-primary py-4"
            activeOpacity={0.85}
          >
            <Text className="text-base font-bold text-white">
              Créer un compte
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.navigate("/(auth)/login")}
            activeOpacity={0.6}
            className="items-center rounded-2xl border-2 border-red-200 py-4"
          >
            <Text className="text-base font-bold text-red-700">
              J'ai déjà un compte
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
