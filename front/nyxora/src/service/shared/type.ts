import { Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const SCREEN_WIDTH = width;
export const SCREEN_HEIGHT = height;

export const wp = (percentage: number): number => {
    return (SCREEN_WIDTH * percentage) / 100;
};

export const hp = (percentage: number): number => {
    return (SCREEN_HEIGHT * percentage) / 100;
};


export const BUTTON_WIDTH = Math.min(wp(90), 500);