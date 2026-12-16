import { View, Text } from "react-native";

export default function AuthHeader() {
  return (
    <View className="flex-row justify-start">
      <View className="flex-row p-3">
        <Text className="text-red-700 font-extrabold text-4xl">N</Text>
        <Text className="text-red-700 font-extrabold text-4xl">Y</Text>
        <View className="bg-primary rounded-md ml-1 mr-1 w-6 items-center">
          <Text className="text-background font-extrabold text-4xl ">X</Text>
        </View>
        <Text className="text-red-700 font-extrabold text-4xl">O</Text>
      </View>
      <Text className="relative top-8 text-[10px] text-red-900">
        PRIVATE MESSAGING
      </Text>
    </View>
  );
}
