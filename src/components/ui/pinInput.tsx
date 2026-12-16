import { RefObject, useEffect, useRef, useState } from "react";
import { StyleSheet, TextInput, View, type TextInputInstance } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
  length?: number;
  error?: boolean;
  autoFocus?: boolean;
  editable?: boolean;
  inputRef?: RefObject<TextInputInstance | null>;
};


export default function PinInput({
  value,
  onChangeText,
  onSubmit,
  length = 6,
  error = false,
  autoFocus,
  editable = true,
  inputRef,
}: Props) {
  const innerRef = useRef<TextInputInstance>(null);
  const ref = inputRef ?? innerRef;
  const [focused, setFocused] = useState(false);

  const offset = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.get() }],
  }));

  useEffect(() => {
    if (!error) return;
    offset.set(
      withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(-6, { duration: 50 }),
        withTiming(6, { duration: 50 }),
        withTiming(0, { duration: 50 }),
      ),
    );
  }, [error, offset]);

  return (
    <View>
      <Animated.View style={shakeStyle}>
        <View className="flex-row gap-2">
          {Array.from({ length }, (_, i) => {
            const filled = i < value.length;
            const active = focused && i === value.length;

            const cellStyle = error
              ? "border-primary bg-red-50"
              : active
                ? "border-primary bg-white"
                : filled
                  ? "border-gray-300 bg-white"
                  : "border-gray-200 bg-gray-50";

            return (
              <View
                key={i}
                className={`h-14 flex-1 items-center justify-center rounded-2xl border-2 ${cellStyle}`}
              >
                {filled && (
                  <Animated.View
                    entering={ZoomIn.duration(150)}
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 7,
                      backgroundColor: "#0A1F44",
                    }}
                  />
                )}
              </View>
            );
          })}
        </View>
      </Animated.View>

      {/* Le vrai champ recouvre les cases : on le touche directement, donc le clavier
          s'ouvre nativement (même s'il a déjà le focus sur Android).
          Opacité 0.02 et pas 0 : iOS ignore les touchers sous 0.01. */}
      <TextInput
        ref={ref}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        selection={{ start: value.length, end: value.length }}
        keyboardType="number-pad"
        maxLength={length}
        autoFocus={autoFocus}
        editable={editable}
        caretHidden
        contextMenuHidden
        autoComplete="off"
        importantForAutofill="no"
        underlineColorAndroid="transparent"
        accessibilityLabel="Code PIN"
        style={[StyleSheet.absoluteFill, { opacity: 0.02, color: "transparent" }]}
      />
    </View>
  );
}
