import Slider from "@react-native-community/slider";
import { useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useAuthState } from "../store/useAuthState";
import { Colors } from "../theme";
import { CommentModalProps } from "../types";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function CommentModal({
  setIsModalOpen,
  cardId,
}: CommentModalProps) {
  const { width, height } = useWindowDimensions();
  const modalWidth = width * 0.85;
  const modalHeight = height * 0.65;
  const [rating, setRating] = useState(1);
  const [comment, setComment] = useState("");
  const accentColor =
    rating <= 2 ? "#ef4444" : rating === 3 ? "#f59e0b" : "#03bd22";

  const ACCESS_TOKEN = useAuthState((state) => state.access_token);

  const handleChange = (selectedRating: number) => {
    setRating(selectedRating);
    console.log(`Selected rating on slider: ${selectedRating}`);
  };

  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const postLocationRate = async (id: number) => {
    try {
      const response = await fetch(
        `http://100.74.232.9:8000/api/locations/${id}/rate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ACCESS_TOKEN}`,
          },
          body: JSON.stringify({
            rating: rating,
            comment: comment,
          }),
        },
      );

      const data = await response.json();

      console.log(
        "Rate status:",
        response.status,
        JSON.stringify(data, null, 2),
      );

      if (response.ok) {
        Alert.alert(
          "Success",
          "Review has been posted successfully.\nOther users can check it now!",
          [
            {
              text: "Confirm",
              onPress: () => setIsModalOpen(false),
            },
          ],
        );
      }
    } catch (error) {
      console.error("Rate error:", error);
    }
  };

  const handlePressSubmit = (id: number) => {
    postLocationRate(id);
    console.log(`LOCATION RATE SUCCESSFULLY POSTED (ID : ${id}`);
  };
  return (
    <Modal
      transparent
      visible={true}
      animationType="fade"
      onRequestClose={() => setIsModalOpen(false)}
      style={{ justifyContent: "center", alignItems: "center" }}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.modalBackground,
            { width: modalWidth, height: modalHeight },
          ]}
        >
          <View style={styles.modalHeader}>
            <Text style={[styles.text, { fontSize: 17 }]}>Rate the place!</Text>

            <Pressable
              style={styles.closeButton}
              onPress={() => setIsModalOpen(false)}
            >
              <Text>X</Text>
            </Pressable>
          </View>
          <View style={styles.modalContentBlock}>
            <Text
              style={[styles.text, { fontSize: 25, marginTop: 10 }]}
            >{`${rating} ⭐`}</Text>
            <View
              style={{
                width: "100%",
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Slider
                style={styles.slider}
                minimumValue={1}
                maximumValue={5}
                step={1}
                value={rating}
                minimumTrackTintColor={accentColor}
                maximumTrackTintColor="#cbd5e1"
                thumbTintColor={accentColor}
                onValueChange={handleChange}
              />
            </View>

            <View style={styles.separator}></View>
            <Text style={[styles.text, { fontSize: 23 }]}>
              Some notifications?
            </Text>
            <TextInput
              multiline
              style={styles.textArea}
              numberOfLines={4}
              placeholder="Write your comment..."
              placeholderTextColor={Colors.text}
              value={comment}
              onChangeText={setComment}
              textAlignVertical="top"
            />

            <AnimatedPressable
              style={[
                styles.button,
                animatedStyle,
                { width: 210, backgroundColor: Colors.primary },
              ]}
              onPress={() => handlePressSubmit(cardId)}
              onPressIn={() => (scale.value = withSpring(0.8))}
              onPressOut={() => (scale.value = withSpring(1))}
            >
              <Text
                style={{ fontFamily: "Text", fontSize: 30, color: "white" }}
              >
                Submit
              </Text>
            </AnimatedPressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  modalBackground: {
    justifyContent: "flex-start",
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: Colors.background,
    borderRadius: 12,
    elevation: 5,
    flexDirection: "column",
    overflow: "hidden",
  },
  modalHeader: {
    height: 40,
    width: "100%",
    backgroundColor: "white",
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomColor: Colors.text2,
    alignItems: "center",
    paddingHorizontal: 10,
  },
  closeButton: {
    width: 35,
    height: 35,
    backgroundColor: "white",
    color: "black",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContentBlock: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    paddingVertical: 15,
  },

  slider: {
    height: 50,
    width: "80%",
  },

  text: {
    fontFamily: "Text",
  },

  separator: {
    width: "95%",
    height: 2,
    borderRadius: 10,
    backgroundColor: "#00000041",
    marginVertical: 30,
  },
  textArea: {
    width: "90%",
    flex: 1,
    borderRadius: 15,
    backgroundColor: "white",
    padding: 20,
    color: Colors.text3,
    fontFamily: "Text",
    marginVertical: 10,
  },

  button: {
    width: 300,
    height: 55,
    borderRadius: 20,
    backgroundColor: Colors.button1,
    color: "black",
    fontSize: 20,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    elevation: 4,
  },
});
