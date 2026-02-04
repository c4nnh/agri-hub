import { TextInput, View, Text } from "react-native";
import { cn } from "../utils/cn";

type InputProps = {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  error?: string;
  className?: string;
};

export function Input({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  error,
  className,
}: InputProps) {
  return (
    <View className="mb-4">
      {label && <Text className="mb-2 text-sm font-medium text-gray-700">{label}</Text>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={secureTextEntry}
        placeholderTextColor="#9ca3af"
        className={cn(
          "rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900",
          "focus:border-primary-500 focus:outline-none",
          error && "border-red-500",
          className,
        )}
      />
      {error && <Text className="mt-1 text-sm text-red-500">{error}</Text>}
    </View>
  );
}
