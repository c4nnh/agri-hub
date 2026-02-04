import { Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { cn } from "../utils/cn";

type ButtonProps = {
  children: React.ReactNode;
  onPress: () => void;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
  disabled?: boolean;
  loading?: boolean;
  className?: string;
};

export function Button({
  children,
  onPress,
  variant = "default",
  size = "default",
  disabled = false,
  loading = false,
  className,
}: ButtonProps) {
  const baseStyles = "rounded-md items-center justify-center";
  const variantStyles = {
    default: "bg-primary-500 active:bg-primary-600",
    outline: "border border-primary-500 bg-transparent",
    ghost: "bg-transparent",
  };
  const sizeStyles = {
    default: "px-4 py-2",
    sm: "px-3 py-1.5",
    lg: "px-6 py-3",
  };
  const textVariantStyles = {
    default: "text-white",
    outline: "text-primary-500",
    ghost: "text-primary-500",
  };
  const textSizeStyles = {
    default: "text-base font-medium",
    sm: "text-sm font-medium",
    lg: "text-lg font-medium",
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      className={cn(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        (disabled || loading) && "opacity-50",
        className,
      )}
    >
      {loading ? (
        <ActivityIndicator color={variant === "default" ? "#ffffff" : "#22c55e"} />
      ) : (
        <Text className={cn(textVariantStyles[variant], textSizeStyles[size])}>{children}</Text>
      )}
    </TouchableOpacity>
  );
}
