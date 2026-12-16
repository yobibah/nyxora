import AuthHeader from "@/components/ui/headers/auth/authHeader";
import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AuthLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: true,
                header: () => (
                    <SafeAreaView edges={["top"]} style={{ backgroundColor: "#FFFFFF" }}>
                        <AuthHeader />
                    </SafeAreaView>
                ),
                animation: "slide_from_right",
                contentStyle: {
                    backgroundColor: "#FFFFFF",
                },
            }}
        >
            <Stack.Screen name="login" />
        </Stack>
    );
}
