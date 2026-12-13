import Svg, { Circle, Path } from "react-native-svg";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { tokens } from "../../constants/ui";

type Props = {
  size?: number;
  showWordmark?: boolean;
  style?: ViewStyle;
  wordmarkColor?: string;
};

export default function MzaziLogo({
  size = 36,
  showWordmark = true,
  style,
  wordmarkColor = tokens.texte,
}: Props) {
  return (
    <View style={[styles.wrap, style]}>
      <Svg width={size} height={size} viewBox="0 0 64 64" accessibilityLabel="Logo Mzazi">
        <Circle cx="32" cy="32" r="32" fill={tokens.primaireVif} />
        <Circle cx="32" cy="22" r="10" fill={tokens.fond} />
        <Path
          d="M20 30 C20 30 25 27 32 27 C39 27 44 30 44 30 C50 36 50 48 44 52 C38 55 26 55 20 52 C14 48 14 36 20 30 Z"
          fill={tokens.fond}
        />
        <Circle cx="32" cy="41" r="7" fill={tokens.primaireVif} opacity={0.35} />
      </Svg>
      {showWordmark && <Text style={[styles.wordmark, { color: wordmarkColor }]}>Mzazi</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  wordmark: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
});
