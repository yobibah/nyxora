import PinInput from "@/components/ui/pinInput";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInLeft,
  SlideInRight,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const PIN_LENGTH = 6;
const USERNAME_MIN_LENGTH = 3;
const PRIMARY = "#D71920";
const SECONDARY = "#0A1F44";
const GREEN = "#22C55E";

// Inscription en 3 étapes : une seule question par écran.
type Step = "pseudo" | "pin" | "confirm";
const REGISTER_STEPS: Step[] = ["pseudo", "pin", "confirm"];

const COPY: Record<"login" | Step, { title: string; subtitle: string; button: string }> = {
  login: {
    title: "Entrez votre code",
    subtitle: "Saisissez votre code PIN pour déverrouiller Nyxora.",
    button: "Se connecter",
  },
  pseudo: {
    title: "Choisissez un pseudo",
    subtitle: "C'est le nom que verront vos contacts. Aucun email ni numéro requis.",
    button: "Continuer",
  },
  pin: {
    title: "Créez votre code",
    subtitle: `${PIN_LENGTH} chiffres pour verrouiller Nyxora sur ce téléphone.`,
    button: "Continuer",
  },
  confirm: {
    title: "Confirmez votre code",
    subtitle: "Saisissez-le une seconde fois.",
    button: "Créer mon compte",
  },
};

export default function Login() {
  const { value } = useLocalSearchParams<{ value?: string }>();
  const isRegister = value === "inscription";
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState<Step>(isRegister ? "pseudo" : "pin");
  const [direction, setDirection] = useState<"forward" | "back" | "none">("none");

  const [username, setUsername] = useState("");
  const [usernameFocused, setUsernameFocused] = useState(false);
  const [pin, setPin] = useState("");
  const [firstPin, setFirstPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const pendingSubmit = useRef<ReturnType<typeof setTimeout> | null>(null);

  const copy = isRegister ? COPY[step] : COPY.login;
  const stepIndex = REGISTER_STEPS.indexOf(step);
  const isPinStep = !isRegister || step !== "pseudo";
  const isUsernameValid = username.length >= USERNAME_MIN_LENGTH;
  const canContinue = isPinStep ? pin.length === PIN_LENGTH : isUsernameValid;
  const isButtonActive = canContinue && !loading;

  const goTo = (next: Step, dir: "forward" | "back") => {
    setDirection(dir);
    setStep(next);
  };

  const cancelPendingSubmit = () => {
    if (pendingSubmit.current) {
      clearTimeout(pendingSubmit.current);
      pendingSubmit.current = null;
    }
  };

  const finish = () => {
    setLoading(true);
    router.replace("/(tabs)/message");
  };

  const submitPin = (code: string) => {
    if (!isRegister) {
      finish();
      return;
    }
    if (step === "pin") {
      setFirstPin(code);
      setPin("");
      goTo("confirm", "forward");
      return;
    }
    if (code !== firstPin) {
      setPin("");
      setFirstPin("");
      setError("Les codes ne correspondent pas. Recommencez.");
      goTo("pin", "back");
      return;
    }
    finish();
  };

  const handleUsernameChange = (text: string) => {
    setError(null);
    setUsername(text.replace(/[^a-zA-Z0-9._]/g, ""));
  };

  // Dès le 6e chiffre, on valide automatiquement (petit délai pour voir le dernier point).
  const handlePinChange = (text: string) => {
    const next = text.replace(/[^0-9]/g, "").slice(0, PIN_LENGTH);
    setError(null);
    setPin(next);
    cancelPendingSubmit();
    if (next.length === PIN_LENGTH) {
      pendingSubmit.current = setTimeout(() => {
        pendingSubmit.current = null;
        submitPin(next);
      }, 150);
    }
  };

  const handleContinue = () => {
    if (!isButtonActive) return;
    cancelPendingSubmit();
    if (isPinStep) {
      submitPin(pin);
    } else {
      goTo("pin", "forward");
    }
  };

  const handleBack = () => {
    cancelPendingSubmit();
    setError(null);
    setPin("");
    if (step === "confirm") {
      setFirstPin("");
      goTo("pin", "back");
    } else if (step === "pin") {
      goTo("pseudo", "back");
    } else if (router.canGoBack()) {
      router.back();
    }
  };

  const switchMode = () => {
    cancelPendingSubmit();
    setError(null);
    setPin("");
    setFirstPin("");
    setUsername("");
    goTo(isRegister ? "pin" : "pseudo", "forward");
    router.setParams({ value: isRegister ? "connexion" : "inscription" });
  };


  const entering =
    direction === "forward"
      ? SlideInRight.duration(280)
      : direction === "back"
        ? SlideInLeft.duration(280)
        : FadeIn.duration(250);

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={{ flex: 1, backgroundColor: "#FFFFFF" }}
    >
      <View
        className="flex-1 px-6"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        {isRegister && (
          <View className="flex-row items-center gap-3 pt-2">
            <Pressable
              onPress={handleBack}
              hitSlop={10}
              accessibilityLabel="Retour"
              className="h-10 w-10 items-center justify-center rounded-full bg-gray-100 active:bg-gray-200"
            >
              <Ionicons name="chevron-back" size={20} color={SECONDARY} />
            </Pressable>
            <View className="flex-1 flex-row gap-1.5">
              {REGISTER_STEPS.map((s, i) => (
                <Animated.View
                  key={s}
                  style={{
                    flex: 1,
                    height: 5,
                    borderRadius: 3,
                    backgroundColor: i <= stepIndex ? PRIMARY : "#E5E7EB",
                    transitionProperty: "backgroundColor",
                    transitionDuration: 300,
                  }}
                />
              ))}
            </View>
            <Text className="w-10 text-right text-xs font-semibold text-gray-400">
              {stepIndex + 1}/{REGISTER_STEPS.length}
            </Text>
          </View>
        )}

        <View className="flex-1">
          <Animated.View
            key={`${isRegister ? "inscription" : "connexion"}-${step}`}
            entering={entering}
            exiting={FadeOut.duration(120)}
            style={StyleSheet.absoluteFill}
          >
            <View className="flex-1 justify-center">
              <Text className="text-center text-[26px] font-bold text-secondary">
                {copy.title}
              </Text>
              <Text className="mt-2 text-center text-[15px] leading-6 text-gray-500">
                {copy.subtitle}
              </Text>

              <View className="mt-8">
                {isPinStep ? (
                  <PinInput
                    value={pin}
                    onChangeText={handlePinChange}
                    onSubmit={handleContinue}
                    length={PIN_LENGTH}
                    error={!!error}
                    autoFocus
                    editable={!loading}
                  />
                ) : (
                  <View
                    className={`flex-row items-center rounded-2xl border-2 px-4 ${
                      usernameFocused
                        ? "border-primary bg-white"
                        : "border-gray-200 bg-gray-50"
                    }`}
                  >
                    <Text
                      style={{
                        color: usernameFocused ? PRIMARY : "#9CA3AF",
                        fontSize: 18,
                        fontWeight: "600",
                      }}
                    >
                      @
                    </Text>
                    <TextInput
                      value={username}
                      onChangeText={handleUsernameChange}
                      onFocus={() => setUsernameFocused(true)}
                      onBlur={() => setUsernameFocused(false)}
                      onSubmitEditing={handleContinue}
                      placeholder="votre_pseudo"
                      placeholderTextColor="#9CA3AF"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="username"
                      textContentType="username"
                      returnKeyType="next"
                      submitBehavior="submit"
                      autoFocus
                      maxLength={30}
                      className="ml-1.5 flex-1 py-4 text-[17px] text-secondary"
                    />
                    {isUsernameValid && (
                      <Ionicons name="checkmark-circle" size={20} color={GREEN} />
                    )}
                  </View>
                )}

                <View className="mt-3 min-h-[20px] flex-row items-center justify-center gap-1.5">
                  {error ? (
                    <>
                      <Ionicons name="alert-circle" size={16} color={PRIMARY} />
                      <Text className="text-sm text-primary">{error}</Text>
                    </>
                  ) : (
                    !isPinStep && (
                      <Text className="text-xs text-gray-400">
                        {USERNAME_MIN_LENGTH} caractères minimum : lettres, chiffres, « . » et « _ »
                      </Text>
                    )
                  )}
                </View>
              </View>

              {!isRegister && (
                <Pressable className="mt-4 flex-row items-center justify-center gap-2 self-center rounded-full border border-gray-200 px-5 py-3 active:bg-gray-50">
                  <Ionicons name="finger-print" size={20} color={PRIMARY} />
                  <Text className="font-semibold text-secondary">
                    Utiliser la biométrie
                  </Text>
                </Pressable>
              )}

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleContinue}
                disabled={!isButtonActive}
                className={`mt-8 rounded-2xl bg-primary py-4 ${
                  isButtonActive ? "" : "opacity-40"
                }`}
                style={
                  isButtonActive
                    ? { boxShadow: "0px 8px 20px rgba(215, 25, 32, 0.25)" }
                    : undefined
                }
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text className="text-center text-base font-bold text-white">
                    {copy.button}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>

        {(!isRegister || step === "pseudo") && (
          <TouchableOpacity onPress={switchMode} activeOpacity={0.6} className="py-2">
            <Text className="text-center text-gray-500">
              {isRegister ? "Déjà un compte ? " : "Pas encore de compte ? "}
              <Text className="font-bold text-primary">
                {isRegister ? "Se connecter" : "S'inscrire"}
              </Text>
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
