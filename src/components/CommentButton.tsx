import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import {
    createAnimatedComponent,
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withTiming,
} from "react-native-reanimated";
import CommentButtonIcon from "../assets/icons/CommentButtonIcon.svg";
import { Colors } from "../theme";
import { addButtonProp } from "../types";
import CommentModal from "./CommentModal";

const AnimatedPressable = createAnimatedComponent(Pressable);

export default function CommentButton({ cardId }: addButtonProp) {
  const [isPressed, setIsPressed] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  //animation ______________________________________________________________________

  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  //animation ______________________________________________________________________

  const togglePress = () => {
    const nextState = !isPressed;

    scale.value = withSequence(
      withTiming(0.8, { duration: 200 }),
      withTiming(1, { duration: 200 }),
    );

    setIsPressed(nextState);
    setIsModalOpen(true);
    console.log(`Add button pressed, id: ${cardId}`);
  };

  return (
    <AnimatedPressable
      style={[styles.addButton, animatedStyle]}
      onPress={() => togglePress()}
    >
      <CommentButtonIcon width={25} height={25} color={"white"} />
      {isModalOpen && (
        <CommentModal setIsModalOpen={setIsModalOpen} cardId={cardId} />
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  addButton: {
    width: "100%",
    height: 80,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
  },
});
