import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";

const PRIMARY = "#D71920";
const SECONDARY = "#0A1F44";

type ScriptItem =
  | { type: "message"; from: "them" | "me"; text: string }
  | { type: "call" };


const SCRIPT: ScriptItem[] = [
  { type: "message", from: "them", text: "Salut ! Tu es dispo ?" },
  { type: "message", from: "me", text: "Oui, je t'appelle." },
  { type: "call" },
  { type: "message", from: "them", text: "Ici, personne ne nous écoute." },
];

const TYPING_MS = 1000;
const BETWEEN_ITEMS_MS = 1200;
const END_PAUSE_MS = 2500;
const RESTART_MS = 600;

export default function WelcomeChat() {
  const [count, setCount] = useState(0);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const wait = (ms: number) =>
      new Promise<void>((resolve) => setTimeout(resolve, ms));

    const play = async () => {
      while (!cancelled) {
        for (let i = 0; i < SCRIPT.length; i++) {
          const item = SCRIPT[i];
    
          if (item.type === "message" && item.from === "them") {
            setTyping(true);
            await wait(TYPING_MS);
            if (cancelled) return;
            setTyping(false);
          }
          setCount(i + 1);
          await wait(BETWEEN_ITEMS_MS);
          if (cancelled) return;
        }
        await wait(END_PAUSE_MS);
        if (cancelled) return;
        setCount(0);
        await wait(RESTART_MS);
      }
    };

    play();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <View className="flex-1 justify-center py-2">
      <View
        style={{ flex: 1, maxHeight: 220 }}
        className="justify-end gap-3 overflow-hidden"
      >
        {SCRIPT.slice(0, count).map((item, i) => (
          <Animated.View
            key={i}
            entering={FadeInDown.springify()}
            exiting={FadeOut.duration(250)}
            layout={LinearTransition.springify()}
            style={{
              alignSelf:
                item.type === "call"
                  ? "center"
                  : item.from === "me"
                    ? "flex-end"
                    : "flex-start",
              maxWidth: "80%",
            }}
          >
            {item.type === "call" ? (
              <CallPill />
            ) : (
              <Bubble from={item.from} text={item.text} />
            )}
          </Animated.View>
        ))}

        {typing && (
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}
            layout={LinearTransition.springify()}
            style={{ alignSelf: "flex-start" }}
          >
            <TypingDots />
          </Animated.View>
        )}
      </View>
    </View>
  );
}

function Bubble({ from, text }: { from: "them" | "me"; text: string }) {
  if (from === "me") {
    return (
      <View className="flex-row items-end gap-1.5 rounded-2xl rounded-br-md bg-primary px-4 py-2.5">
        <Text className="shrink text-[15px] text-white">{text}</Text>
        <Ionicons name="checkmark-done" size={14} color="rgba(255,255,255,0.8)" />
      </View>
    );
  }

  return (
    <View className="rounded-2xl rounded-bl-md bg-gray-100 px-4 py-2.5">
      <Text className="text-[15px] text-secondary">{text}</Text>
    </View>
  );
}

function TypingDots() {
  return (
    <View className="flex-row items-center gap-1 rounded-2xl rounded-bl-md bg-gray-100 px-4 py-4">
      {[0, 150, 300].map((delay) => (
        <Animated.View
          key={delay}
          style={{
            width: 7,
            height: 7,
            borderRadius: 3.5,
            backgroundColor: "#9CA3AF",
            animationName: {
              "0%": { transform: [{ translateY: 0 }], opacity: 0.4 },
              "30%": { transform: [{ translateY: -4 }], opacity: 1 },
              "60%": { transform: [{ translateY: 0 }], opacity: 0.4 },
              "100%": { transform: [{ translateY: 0 }], opacity: 0.4 },
            },
            animationDuration: 900,
            animationDelay: delay,
            animationIterationCount: "infinite",
          }}
        />
      ))}
    </View>
  );
}

function CallPill() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <View
      className="flex-row items-center gap-3 rounded-full py-2 pl-2 pr-5"
      style={{ backgroundColor: SECONDARY }}
    >
      <View className="h-9 w-9 items-center justify-center">
        <PulseRing delay={0} />
        <PulseRing delay={800} />
        <View className="h-9 w-9 items-center justify-center rounded-full bg-primary">
          <Ionicons name="call" size={16} color="#FFFFFF" />
        </View>
      </View>
      <View>
        <Text className="text-sm font-semibold text-white">Appel chiffré</Text>
        <View className="flex-row items-center gap-1">
          <Ionicons name="lock-closed" size={10} color="#9CA3AF" />
          <Text className="text-xs text-gray-300">
            {mm}:{ss}
          </Text>
        </View>
      </View>
    </View>
  );
}

// Onde qui s'élargit et s'efface autour de l'icône d'appel.
function PulseRing({ delay }: { delay: number }) {
  return (
    <Animated.View
      style={{
        position: "absolute",
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: PRIMARY,
        animationName: {
          from: { opacity: 0.6, transform: [{ scale: 1 }] },
          to: { opacity: 0, transform: [{ scale: 1.8 }] },
        },
        animationDuration: 1600,
        animationDelay: delay,
        animationIterationCount: "infinite",
        animationTimingFunction: "ease-out",
        animationFillMode: "backwards",
      }}
    />
  );
}
