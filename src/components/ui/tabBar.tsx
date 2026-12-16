import type { BottomTabBarProps } from "expo-router/tabs";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const PRIMARY = "#D71920";
const INACTIVE = "#6B7280";
const PILL_COLOR = "#FDECEC";
const PILL_W = 64;
const PILL_H = 32;

export default function TabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const [width, setWidth] = useState(0);
  const tabWidth = width / state.routes.length;

  const pillX = useSharedValue(0);
  const placed = useRef(false);

  useEffect(() => {
    if (!width) return;
    const target = state.index * tabWidth + (tabWidth - PILL_W) / 2;

    if (!placed.current) {
      pillX.set(target);
      placed.current = true;
    } else {
      pillX.set(withSpring(target, { damping: 18, stiffness: 190 }));
    }
  }, [state.index, tabWidth, width, pillX]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillX.get() }],
  }));

  return (
    <View
      style={{
        paddingBottom: Math.max(insets.bottom, 10),
        backgroundColor: "#FFFFFF",
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: "#E5E7EB",
        boxShadow: "0px -6px 20px rgba(10, 31, 68, 0.06)",
      }}
    >
      <View
        role="tablist"
        className="flex-row pt-2"
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        <Animated.View
          style={[
            {
              position: "absolute",
              top: 8,
              left: 0,
              width: PILL_W,
              height: PILL_H,
              borderRadius: PILL_H / 2,
              backgroundColor: PILL_COLOR,
              opacity: width ? 1 : 0,
            },
            pillStyle,
          ]}
        />

        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const color = focused ? PRIMARY : INACTIVE;
          const label = options.title ?? route.name;

          const onPress = () => {
            const event = emitter.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          const onLongPress = () => {
            emitter.emit({ type: "tabLongPress", target: route.key });
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              onLongPress={onLongPress}
              role="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              className="flex-1 items-center"
            >
              {({ pressed }) => (
                <Animated.View
                  style={{
                    alignItems: "center",
                    transform: [{ scale: pressed ? 0.9 : 1 }],
                    transitionProperty: "transform",
                    transitionDuration: 120,
                  }}
                >
                  <View
                    style={{
                      width: PILL_W,
                      height: PILL_H,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Animated.View
                      style={{
                        transform: [{ scale: focused ? 1.08 : 1 }],
                        transitionProperty: "transform",
                        transitionDuration: 200,
                      }}
                    >
                      {options.tabBarIcon?.({ focused, color, size: 24 })}
                    </Animated.View>
                    {options.tabBarBadge !== undefined && (
                      <Badge value={options.tabBarBadge} />
                    )}
                  </View>
                  <Text
                    style={{
                      color,
                      fontSize: 12,
                      marginTop: 4,
                      fontWeight: focused ? "700" : "500",
                    }}
                  >
                    {label}
                  </Text>
                </Animated.View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Badge({ value }: { value: number | string }) {
  return (
    <View
      style={{
        position: "absolute",
        top: -2,
        right: 12,
        minWidth: 18,
        height: 18,
        paddingHorizontal: 4,
        borderRadius: 9,
        borderWidth: 2,
        borderColor: "#FFFFFF",
        backgroundColor: PRIMARY,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: "#FFFFFF", fontSize: 10, fontWeight: "700" }}>
        {value}
      </Text>
    </View>
  );
}
