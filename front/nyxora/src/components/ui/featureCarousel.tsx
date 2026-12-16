import { Ionicons } from "@expo/vector-icons";
import { ComponentProps, ComponentType, useEffect, useRef, useState } from "react";
import { Text, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import {
  CallDemo,
  CardTheme,
  DecryptDemo,
  DeleteDemo,
  DemoProps,
  TypingDemo,
  VideoDemo,
} from "./featureDemos";

type IconName = ComponentProps<typeof Ionicons>["name"];

const PRIMARY = "#D71920";
const SECONDARY = "#0A1F44";

const THEMES = {
  dark: {
    bg: SECONDARY,
    surface: "rgba(255,255,255,0.07)",
    bubble: "rgba(255,255,255,0.13)",
    fg: "#FFFFFF",
    muted: "#AEB6C8",
    accent: "#FF4D55",
    shadow: "0px 14px 30px rgba(10, 31, 68, 0.35)",
  },
  light: {
    bg: "#FFFFFF",
    surface: "#F4F5F8",
    bubble: "#E6E8EE",
    fg: SECONDARY,
    muted: "#6B7280",
    accent: PRIMARY,
    shadow: "0px 14px 30px rgba(10, 31, 68, 0.16)",
    border: "#EEF0F4",
  },
  red: {
    bg: PRIMARY,
    surface: "rgba(255,255,255,0.14)",
    bubble: "rgba(255,255,255,0.22)",
    fg: "#FFFFFF",
    muted: "rgba(255,255,255,0.8)",
    accent: "#FFFFFF",
    shadow: "0px 14px 30px rgba(215, 25, 32, 0.35)",
  },
} satisfies Record<string, CardTheme>;

type Feature = {
  icon: IconName;
  title: string;
  text: string;
  theme: CardTheme;
  Demo: ComponentType<DemoProps>;
};

const FEATURES: Feature[] = [
  {
    icon: "create",
    title: "Écriture sécurisée",
    text: "Vos messages sont chiffrés sur votre téléphone avant l'envoi.",
    theme: THEMES.dark,
    Demo: TypingDemo,
  },
  {
    icon: "lock-closed",
    title: "Tout est chiffré",
    text: "Messages, photos et fichiers : seuls vous et votre contact pouvez les lire.",
    theme: THEMES.light,
    Demo: DecryptDemo,
  },
  {
    icon: "call",
    title: "Appels chiffrés",
    text: "Vos appels vocaux sont chiffrés de bout en bout.",
    theme: THEMES.red,
    Demo: CallDemo,
  },
  {
    icon: "videocam",
    title: "Vidéo chiffrée",
    text: "Vos appels vidéo restent strictement entre vous.",
    theme: THEMES.dark,
    Demo: VideoDemo,
  },
  {
    icon: "trash",
    title: "Suppression totale",
    text: "Effacez vos données en totalité, définitivement.",
    theme: THEMES.light,
    Demo: DeleteDemo,
  },
];

const CARD_HEIGHT = 178;
const STACK_OFFSET = 14; // décalage vertical entre les cartes de la pile
const AUTO_SWIPE_MS = 4000;

export default function FeatureCarousel() {
  const [top, setTop] = useState(0);
  const [paused, setPaused] = useState(false);
  const [autoTick, setAutoTick] = useState(0);

  // Défilement automatique : la carte du dessus s'envole toutes les 4 s,
  // sauf pendant que l'utilisateur la tient.
  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => setAutoTick((t) => t + 1), AUTO_SWIPE_MS);
    return () => clearTimeout(id);
  }, [paused, top]);

  const next = () => setTop((t) => (t + 1) % FEATURES.length);

  return (
    <View>
      <View style={{ height: CARD_HEIGHT + STACK_OFFSET * 2 + 8 }}>
        {FEATURES.map((feature, i) => (
          <StackCard
            key={feature.title}
            feature={feature}
            pos={(i - top + FEATURES.length) % FEATURES.length}
            autoTick={autoTick}
            onSwiped={next}
            onHold={setPaused}
          />
        ))}
      </View>

      <View className="mt-3 flex-row justify-center gap-1.5">
        {FEATURES.map((feature, i) => (
          <Animated.View
            key={feature.title}
            style={{
              height: 6,
              width: i === top ? 22 : 6,
              borderRadius: 3,
              backgroundColor: PRIMARY,
              opacity: i === top ? 1 : 0.25,
              transitionProperty: ["width", "opacity"],
              transitionDuration: 300,
            }}
          />
        ))}
      </View>
    </View>
  );
}

type StackCardProps = {
  feature: Feature;
  pos: number; // 0 = carte du dessus
  autoTick: number;
  onSwiped: () => void;
  onHold: (held: boolean) => void;
};

function StackCard({ feature, pos, autoTick, onSwiped, onHold }: StackCardProps) {
  const { width } = useWindowDimensions();
  const isTop = pos === 0;
  const outX = width * 1.3;

  const x = useSharedValue(0);
  const depth = useSharedValue(pos);
  const leaving = useSharedValue(false);

  // Quand la carte change de place dans la pile, elle glisse vers sa nouvelle position.
  // Si elle vient d'être éjectée, elle revient derrière la pile.
  useEffect(() => {
    depth.set(withSpring(pos, { damping: 18, stiffness: 160 }));
    if (pos !== 0) {
      x.set(withTiming(0, { duration: 450 }));
      leaving.set(false);
    }
  }, [pos, depth, x, leaving]);

  // Défilement automatique : seule la carte du dessus réagit au « tick ».
  const lastTick = useRef(autoTick);
  useEffect(() => {
    const changed = autoTick !== lastTick.current;
    lastTick.current = autoTick;
    if (!changed || !isTop || leaving.get()) return;
    leaving.set(true);
    x.set(
      withTiming(-outX, { duration: 500 }, (finished) => {
        if (finished) scheduleOnRN(onSwiped);
      }),
    );
  }, [autoTick, isTop, outX, x, leaving, onSwiped]);

  const pan = usePanGesture({
    enabled: isTop,
    activeOffsetX: [-10, 10],
    failOffsetY: [-20, 20],
    onBegin: () => {
      "worklet";
      scheduleOnRN(onHold, true);
    },
    onUpdate: (e) => {
      "worklet";
      if (leaving.get()) return;
      x.set(e.translationX);
    },
    onDeactivate: (e) => {
      "worklet";
      if (leaving.get()) return;
      const flung = Math.abs(e.velocityX) > 800;
      if (Math.abs(e.translationX) > width * 0.28 || flung) {
        const dir = Math.sign(e.translationX || e.velocityX) || 1;
        leaving.set(true);
        x.set(
          withTiming(dir * outX, { duration: 260 }, (finished) => {
            if (finished) scheduleOnRN(onSwiped);
          }),
        );
      } else {
        x.set(withSpring(0, { damping: 15, stiffness: 180 }));
      }
    },
    onFinalize: () => {
      "worklet";
      scheduleOnRN(onHold, false);
    },
  });

  const animatedStyle = useAnimatedStyle(() => {
    const d = depth.get();
    const scale = interpolate(d, [0, 1, 2, 3], [1, 0.94, 0.88, 0.82], Extrapolation.CLAMP);
    const translateY = interpolate(
      d,
      [0, 1, 2, 3],
      [0, STACK_OFFSET, STACK_OFFSET * 2, STACK_OFFSET * 2.5],
      Extrapolation.CLAMP,
    );
    // Légère rotation des cartes de la pile, et inclinaison pendant le glissement.
    const tilt = interpolate(d, [0, 1, 2, 3], [0, -3, 3, 0], Extrapolation.CLAMP);
    const drag = interpolate(x.get(), [-width, 0, width], [-14, 0, 14]);
    const opacity = interpolate(d, [0, 2, 3], [1, 1, 0], Extrapolation.CLAMP);

    return {
      opacity,
      transform: [
        { translateX: x.get() },
        { translateY },
        { rotate: `${tilt + drag}deg` },
        { scale },
      ],
    };
  });

  const { theme, Demo } = feature;

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[
          { position: "absolute", top: 0, left: 0, right: 0, zIndex: 10 - pos },
          animatedStyle,
        ]}
      >
        <View
          style={{
            height: CARD_HEIGHT,
            borderRadius: 26,
            padding: 14,
            backgroundColor: theme.bg,
            boxShadow: theme.shadow,
            borderWidth: theme.border ? 1 : 0,
            borderColor: theme.border,
          }}
        >
          <View
            style={{
              height: 92,
              borderRadius: 18,
              padding: 12,
              justifyContent: "center",
              backgroundColor: theme.surface,
            }}
          >
            <Demo active={isTop} theme={theme} />
          </View>

          <View className="mt-3 flex-row items-center gap-2 px-1">
            <Ionicons name={feature.icon} size={16} color={theme.accent} />
            <Text style={{ color: theme.fg }} className="text-base font-bold">
              {feature.title}
            </Text>
          </View>
          <Text
            style={{ color: theme.muted }}
            className="mt-0.5 px-1 text-[13px] leading-[18px]"
            numberOfLines={2}
          >
            {feature.text}
          </Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}
