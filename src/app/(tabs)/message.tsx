import { Ionicons } from "@expo/vector-icons";
import { View, Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Message() {
  const type = ["text", "audio", "video", "image", "appel", "fichier"];

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View className="flex-1 bg-white px-6 py-4">
        <View className="flex flex-row items-center justify-between">
          <View className="flex-row ">
            <Text className="text-red-700 font-extrabold text-4xl">N</Text>
            <Text className="text-red-700 font-extrabold text-4xl">Y</Text>
            <View className="bg-primary rounded-md ml-1 mr-1 w-6 items-center">
              <Text className="text-background font-extrabold text-4xl ">
                X
              </Text>
            </View>
            <Text className="text-red-700 font-extrabold text-4xl">O</Text>
          </View>

          <View className="flex flex-row gap-4">
            <TouchableOpacity className="bg-red-100 w-10 h-10 rounded-full items-center justify-center">
              <Ionicons name="search-outline" size={24} color={"red"} />
            </TouchableOpacity>

            <TouchableOpacity className="w-10 h-10 rounded-full items-center justify-center">
              <Ionicons name="create-outline" size={24} color={"red"} />
            </TouchableOpacity>
          </View>
        </View>

        <View className="flex mt-10">
            <Text className="text-red-600 font-bold text-4xl">Messages</Text>
            <Text className="text-gray-500">Chiffrés de bout en bout · effacés après 3 h</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
