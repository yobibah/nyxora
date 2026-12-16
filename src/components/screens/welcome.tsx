import { BUTTON_WIDTH } from "@/service/shared/type";
import { Icon } from "expo-router";
import {
  View,
  Text,
  Pressable,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Welcome() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View className="flex-1  bg-slate-100 px-6 justify-between">
        <View className="flex-row justify-start">
          <View className="flex-row p-3">
            <Text className="text-red-700 font-extrabold text-4xl">N</Text>
            <Text className="text-red-700 font-extrabold text-4xl">Y</Text>
            <View className="bg-primary rounded-md ml-1 mr-1 w-6 items-center">
              <Text className="text-background font-extrabold text-4xl ">
                X
              </Text>
            </View>
            <Text className="text-red-700 font-extrabold text-4xl">O</Text>
          </View>
          <Text className="relative top-8 text-[10px] text-red-900">
            PRIVATE MESSAGING
          </Text>
        </View>

        <View className=" justify-center items-center ">
          <Text className="font-bold text-[30px]">Vos échanges.</Text>
          <Text className="font-bold  text-red-700 text-[30px]">
            Votre liberté.
          </Text>
        </View>

        <View className="justify-center items-center gap-4 bottom-10">
          <TouchableOpacity
            className={`bg-primary p-4 items-center rounded-lg`}
            style={{ width: BUTTON_WIDTH }}
          >
            <Text className="text-white">Creer un compte</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className={`p-4 border border-red-300 rounded-lg items-center`}
            style={{ width: BUTTON_WIDTH }}
          >
            <Text className="text-red-700 font-bold">
              J'ai deja un compte . Se connecter
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
