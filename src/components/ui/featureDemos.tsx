import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Platform, Text, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  ZoomIn,
  ZoomOut,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

export type CardTheme = {
  bg: string;
  surface: string; // fond de la zone de démo
  bubble: string; // fond des bulles / éléments dans la démo
  fg: string;
  muted: string;
  accent: string;
  shadow: string;
  border?: string;
};

export type DemoProps = { active: boolean; theme: CardTheme };

const GREEN = "#22C55E";
const MONO = Platform.select({ ios: "Menlo", default: "monospace" });

/* ------------------------------------------------------------------ */
/* 1. Écriture sécurisée : un message se tape puis est chiffré         */
/* ------------------------------------------------------------------ */

const TYPED = "On se voit à 20h ?";

export function TypingDemo({ active, theme }: DemoProps) {
  const [chars, setChars] = useState(0);
  const done = chars >= TYPED.length;

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const holdFrames = 20;
    const id = setInterval(() => {
      frame = (frame + 1) % (TYPED.length + holdFrames);
      setChars(Math.min(frame, TYPED.length));
    }, 80);
    return () => clearInterval(id);
  }, [active]);

  return (
    <View className="gap-2">
      <View
        className="flex-row items-center gap-2 rounded-full py-2 pl-3 pr-1.5"
        style={{ backgroundColor: theme.bubble }}
      >
        <Ionicons name="lock-closed" size={13} color={theme.accent} />
        <View className="flex-1 flex-row items-center">
          <Text style={{ color: theme.fg, fontSize: 14 }} numberOfLines={1}>
            {TYPED.slice(0, chars)}
          </Text>
          <Caret color={theme.accent} />
        </View>
        <View
          className="h-7 w-7 items-center justify-center rounded-full"
          style={{ backgroundColor: done ? GREEN : theme.accent }}
        >
          <Ionicons name={done ? "checkmark" : "arrow-up"} size={15} color="#FFFFFF" />
        </View>
      </View>

      <View className="h-4 flex-row items-center">
        {done && (
          <Animated.View
            entering={ZoomIn.duration(200)}
            exiting={FadeOut.duration(150)}
          >
            <View className="flex-row items-center gap-1">
              <Ionicons name="shield-checkmark" size={12} color={GREEN} />
              <Text style={{ color: theme.muted, fontSize: 11 }}>
                Chiffré avant l'envoi
              </Text>
            </View>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

function Caret({ color }: { color: string }) {
  return (
    <Animated.View
      style={{
        width: 2,
        height: 16,
        marginLeft: 1,
        borderRadius: 1,
        backgroundColor: color,
        animationName: { from: { opacity: 1 }, to: { opacity: 0 } },
        animationDuration: 500,
        animationIterationCount: "infinite",
        animationDirection: "alternate",
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* 2. Tout est chiffré : un message brouillé se déchiffre              */
/* ------------------------------------------------------------------ */

const PLAIN = "Rendez-vous à 20h";
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghkmnpqrstuvwxyz23456789#$%&@*+=?";
const SCRAMBLE_FRAMES = 10;
const HOLD_FRAMES = 30;
const DECRYPT_CYCLE = SCRAMBLE_FRAMES + PLAIN.length * 2 + HOLD_FRAMES;

function scramble(text: string, revealed: number) {
  return text
    .split("")
    .map((c, i) =>
      i < revealed || c === " "
        ? c
        : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
    )
    .join("");
}

export function DecryptDemo({ active, theme }: DemoProps) {
  const [text, setText] = useState(() => scramble(PLAIN, 0));
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const id = setInterval(() => {
      frame = (frame + 1) % DECRYPT_CYCLE;
      const revealed =
        frame < SCRAMBLE_FRAMES
          ? 0
          : Math.min(PLAIN.length, Math.floor((frame - SCRAMBLE_FRAMES) / 2));
      // Le texte aléatoire est calculé ici (et pas au rendu) pour changer à chaque image.
      setText(scramble(PLAIN, revealed));
      setDone(revealed >= PLAIN.length);
    }, 60);
    return () => clearInterval(id);
  }, [active]);

  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-1.5">
        <Ionicons
          name={done ? "lock-open" : "lock-closed"}
          size={12}
          color={done ? GREEN : theme.muted}
        />
        <Text
          style={{ color: done ? GREEN : theme.muted, fontSize: 11, fontWeight: "600" }}
        >
          {done ? "Déchiffré sur votre appareil" : "Message chiffré"}
        </Text>
      </View>
      <View
        className="self-start rounded-2xl px-3.5 py-2"
        style={{ backgroundColor: theme.bubble, borderBottomLeftRadius: 6 }}
      >
        <Text style={{ color: theme.fg, fontFamily: MONO, fontSize: 14 }}>
          {text}
        </Text>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Appels chiffrés : appel en cours avec onde audio                 */
/* ------------------------------------------------------------------ */

const BARS = [
  { d: 520, delay: 0 },
  { d: 740, delay: 120 },
  { d: 460, delay: 60 },
  { d: 820, delay: 200 },
  { d: 600, delay: 40 },
  { d: 700, delay: 160 },
  { d: 480, delay: 90 },
  { d: 900, delay: 10 },
  { d: 560, delay: 140 },
  { d: 680, delay: 70 },
  { d: 500, delay: 180 },
  { d: 780, delay: 30 },
  { d: 620, delay: 110 },
  { d: 540, delay: 50 },
];

export function CallDemo({ active, theme }: DemoProps) {
  const [seconds, setSeconds] = useState(12);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [active]);

  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(
    seconds % 60,
  ).padStart(2, "0")}`;

  return (
    <View className="flex-row items-center gap-3">
      <View
        className="h-11 w-11 items-center justify-center rounded-full"
        style={{ backgroundColor: theme.bubble }}
      >
        <Text style={{ color: theme.fg, fontWeight: "700", fontSize: 14 }}>AL</Text>
      </View>

      <View className="flex-1 gap-1.5">
        <View className="flex-row items-center justify-between">
          <Text style={{ color: theme.fg, fontWeight: "700", fontSize: 14 }}>Alex</Text>
          <View className="flex-row items-center gap-1">
            <Ionicons name="lock-closed" size={10} color={theme.muted} />
            <Text style={{ color: theme.muted, fontSize: 11, fontVariant: ["tabular-nums"] }}>
              {time}
            </Text>
          </View>
        </View>

        <View className="h-6 flex-row items-center gap-[3px]">
          {BARS.map((bar, i) => (
            <Animated.View
              key={i}
              style={{
                width: 3,
                height: 22,
                borderRadius: 2,
                backgroundColor: theme.fg,
                opacity: 0.9,
                animationName: {
                  from: { transform: [{ scaleY: 0.25 }] },
                  to: { transform: [{ scaleY: 1 }] },
                },
                animationDuration: bar.d,
                animationDelay: bar.delay,
                animationIterationCount: "infinite",
                animationDirection: "alternate",
                animationTimingFunction: "ease-in-out",
              }}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Vidéo chiffrée : deux vignettes vidéo + badge chiffré            */
/* ------------------------------------------------------------------ */

export function VideoDemo({ theme }: DemoProps) {
  return (
    <View
      className="h-[68px] items-center justify-center overflow-hidden rounded-xl"
      style={{ backgroundColor: theme.bubble }}
    >
      <Ionicons name="person" size={34} color={theme.muted} />

      <View className="absolute left-2 top-2 flex-row items-center gap-1 rounded-full bg-black/30 px-2 py-0.5">
        <Animated.View
          style={{
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: "#EF4444",
            animationName: { from: { opacity: 1 }, to: { opacity: 0.2 } },
            animationDuration: 700,
            animationIterationCount: "infinite",
            animationDirection: "alternate",
          }}
        />
        <Ionicons name="lock-closed" size={9} color="#FFFFFF" />
        <Text style={{ color: "#FFFFFF", fontSize: 9, fontWeight: "700" }}>E2EE</Text>
      </View>

      {/* Vignette de l'utilisateur, qui flotte légèrement. */}
      <Animated.View
        style={{
          position: "absolute",
          right: 8,
          bottom: 8,
          width: 44,
          height: 32,
          borderRadius: 8,
          backgroundColor: theme.surface,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.25)",
          alignItems: "center",
          justifyContent: "center",
          animationName: {
            from: { transform: [{ translateY: 0 }] },
            to: { transform: [{ translateY: -4 }] },
          },
          animationDuration: 1400,
          animationIterationCount: "infinite",
          animationDirection: "alternate",
          animationTimingFunction: "ease-in-out",
        }}
      >
        <Ionicons name="person" size={16} color={theme.fg} />
      </Animated.View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Suppression totale : les messages s'effacent un par un           */
/* ------------------------------------------------------------------ */

const LINES = [
  { width: "70%", align: "flex-start" },
  { width: "55%", align: "flex-end" },
  { width: "45%", align: "flex-start" },
] as const;

export function DeleteDemo({ active, theme }: DemoProps) {
  const [count, setCount] = useState<number>(LINES.length);
  const shake = useSharedValue(0);

  const trashStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${shake.get()}deg` }],
  }));

  useEffect(() => {
    if (!active) return;
    let step = 0;
    // 3 suppressions, une pause sur « Tout est effacé », puis on recommence.
    const id = setInterval(() => {
      step = (step + 1) % 7;
      if (step <= LINES.length) {
        setCount(LINES.length - step);
        shake.set(
          withSequence(
            withTiming(-14, { duration: 60 }),
            withTiming(14, { duration: 60 }),
            withTiming(0, { duration: 60 }),
          ),
        );
      } else if (step === 6) {
        setCount(LINES.length);
      }
    }, 650);
    return () => clearInterval(id);
  }, [active, shake]);

  return (
    <View className="flex-row items-center gap-3">
      <View className="h-[60px] flex-1 justify-center gap-2">
        {LINES.slice(0, count).map((line, i) => (
          <Animated.View
            key={i}
            entering={FadeIn.duration(250)}
            exiting={ZoomOut.duration(250)}
            style={{
              width: line.width,
              alignSelf: line.align,
              height: 12,
              borderRadius: 6,
              backgroundColor: theme.bubble,
            }}
          />
        ))}
        {count === 0 && (
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}
            style={{ alignSelf: "center" }}
          >
            <View className="flex-row items-center gap-1.5">
              <Ionicons name="checkmark-circle" size={16} color={GREEN} />
              <Text style={{ color: theme.fg, fontSize: 13, fontWeight: "600" }}>
                Tout est effacé
              </Text>
            </View>
          </Animated.View>
        )}
      </View>

      <Animated.View
        style={[
          {
            width: 40,
            height: 40,
            borderRadius: 20,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: theme.accent,
          },
          trashStyle,
        ]}
      >
        <Ionicons name="trash" size={18} color="#FFFFFF" />
      </Animated.View>
    </View>
  );
}
