import { StyleSheet, Text, View } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { useTripState } from "../store/useTripState";
export default function LoactionsSorting() {
  const setSort = useTripState((state) => state.setSort);
  const sortBy = useTripState((state) => state.sortBy);

  const sortMethods = [
    { label: "Low price", value: "price_asc" },
    { label: "High price", value: "price_desc" },
    { label: "Rating", value: "rating_desc" },
    { label: "Distance", value: "distance_asc" },
  ];

  return (
    <View style={styles.sortingMenuBackground}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          width: "100%",
          paddingHorizontal: 20,
        }}
      >
        <Text style={[styles.text, { marginLeft: 10, fontSize: 17 }]}>
          Sorted by:{" "}
        </Text>
        <Dropdown
          style={styles.dropdown}
          data={sortMethods}
          labelField={"label"}
          valueField={"value"}
          placeholder="Choose.."
          value={sortBy}
          onChange={(item) => {
            setSort(item.value);
          }}
          itemTextStyle={[styles.text, { fontSize: 12 }]}
          placeholderStyle={styles.text}
          selectedTextStyle={styles.text}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sortingMenuBackground: {
    width: "100%",
    height: 70,
    marginTop: 100,
    justifyContent: "center",
    alignItems: "flex-start",
    textAlign: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#00000044",
  },

  dropdown: {
    height: 40,
    width: 100,
    backgroundColor: "white",
    borderRadius: 10,
  },

  text: {
    fontSize: 14,
    fontFamily: "Text",
    textAlign: "center",
    alignSelf: "center",
    padding: 5,
  },
});
