import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps, ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Image,
} from "react-native";
import { type Product, money } from "../lib/api";
import { useInventory } from "../lib/inventory";
import { useState } from "react";

export const colors = {
  green: "#166858",
  ink: "#14362F",
  muted: "#506D64",
  background: "#F4F7F5",
  pale: "#E2F0E8",
  white: "#FFFFFF",
  line: "#D5E2DA",
  amber: "#8A4C00",
  warning: "#FFF1D5",
  gold: "#E9A325",
  red: "#A52D32",
  pink: "#FDEDEE",
};

export type IconName = ComponentProps<typeof Ionicons>["name"];
export const Icon = Ionicons;

export function Screen({
  children,
  refreshable = false,
}: {
  children: ReactNode;
  refreshable?: boolean;
}) {
  const { loading, refresh } = useInventory();
  return (
    <ScrollView
      style={styles.screen}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.container}
      refreshControl={
        refreshable ? (
          <RefreshControl
            refreshing={loading}
            onRefresh={refresh}
            tintColor={colors.green}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <Text accessibilityRole="header" style={styles.title}>
      {children}
    </Text>
  );
}

export function Button({
  label,
  onPress,
  icon,
  tone = "primary",
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  tone?: "primary" | "danger" | "soft";
  disabled?: boolean;
}) {
  const labelColor =
    tone === "primary"
      ? colors.white
      : tone === "danger"
        ? colors.red
        : colors.green;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[tone],
        (pressed || disabled) && styles.dim,
      ]}
    >
      {icon && <Icon name={icon} size={19} color={labelColor} />}
      <Text
        style={{ color: labelColor, fontWeight: "700", textAlign: "center" }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function IconButton({
  label,
  icon,
  onPress,
  disabled = false,
  danger = false,
}: {
  label: string;
  icon: IconName;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        (disabled || pressed) && styles.dim,
      ]}
    >
      <Icon name={icon} size={22} color={danger ? colors.red : colors.green} />
    </Pressable>
  );
}

export function Field({
  label,
  ...props
}: ComponentProps<typeof TextInput> & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={[styles.input, props.style]}
      />
    </View>
  );
}

export function Notice({
  message,
  kind = "plain",
}: {
  message: string;
  kind?: "plain" | "error" | "warning";
}) {
  return (
    <Text
      accessibilityLiveRegion="polite"
      style={[
        styles.notice,
        kind === "error" && styles.error,
        kind === "warning" && styles.warning,
      ]}
    >
      {message}
    </Text>
  );
}

export function InventoryFeedback() {
  const { data, error, loading, refresh } = useInventory();
  if (error)
    return (
      <View style={styles.field}>
        <Notice message={error} kind="error" />
        <Button label="Tentar novamente" tone="soft" onPress={refresh} />
      </View>
    );
  if (!data && loading)
    return (
      <ActivityIndicator
        accessibilityLabel="Carregando estoque"
        color={colors.green}
      />
    );
  return null;
}

export function ProductPhoto({
  uri,
  name,
  large = false,
}: {
  uri?: string | null;
  name: string;
  large?: boolean;
}) {
  const [failedUri, setFailedUri] = useState<string | null>(null);

  if (!uri || failedUri === uri) {
    return (
      <Icon name="cube-outline" size={large ? 64 : 23} color={colors.green} />
    );
  }

  return (
    <Image
      source={{ uri }}
      accessibilityLabel={`Foto de ${name}`}
      resizeMode={large ? "contain" : "cover"}
      onError={() => setFailedUri(uri)}
      style={
        large
          ? { width: "100%", height: 180, borderRadius: 12 }
          : { width: 42, height: 42, borderRadius: 9 }
      }
    />
  );
}

export function ProductCard({
  product,
  onPress,
  variant = "list",
}: {
  product: Product;
  onPress: () => void;
  variant?: "list" | "alert" | "summary";
}) {
  const { name, quantity, minStock, category } = product;
  const amountColor =
    quantity === 0
      ? colors.red
      : quantity <= minStock
        ? colors.amber
        : colors.green;
  const ratio = minStock ? Math.min(1, quantity / minStock) : 0;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.dim]}
    >
      <View style={styles.row}>
        {variant === "list" && (
          <View style={styles.tile}>
            <ProductPhoto
              key={product.imageUrl ?? "sem-foto"}
              uri={product.imageUrl}
              name={product.name}
            />
          </View>
        )}
        <View style={styles.grow}>
          <Text style={styles.label}>{name}</Text>
          <Text style={styles.muted}>
            {variant === "alert"
              ? `Mínimo: ${minStock} un.`
              : variant === "list"
                ? `${category.name} · ${money(product.price)}`
                : category.name}
          </Text>
        </View>
        <Text style={{ color: amountColor, fontWeight: "700" }}>
          {quantity} un.
        </Text>
      </View>
      {variant === "alert" && (
        <View style={styles.bar}>
          <View
            style={{
              backgroundColor: colors.gold,
              width: `${100 * ratio}%`,
              height: "100%",
              borderRadius: 4,
            }}
          />
        </View>
      )}
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: {
    padding: 18,
    paddingBottom: 38,
    gap: 13,
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
  },
  title: { fontSize: 23, fontWeight: "800", color: colors.ink },
  label: { fontSize: 16, color: colors.ink, fontWeight: "700" },
  muted: { fontSize: 13, color: colors.muted },
  field: { gap: 6 },
  input: {
    minHeight: 48,
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 12,
    color: colors.ink,
    fontSize: 16,
  },
  button: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    borderRadius: 9,
    padding: 10,
  },
  primary: { backgroundColor: colors.green },
  soft: { backgroundColor: colors.pale },
  danger: {
    backgroundColor: colors.pink,
    borderWidth: 1,
    borderColor: "#EDB6B8",
  },
  dim: { opacity: 0.58 },
  card: {
    padding: 12,
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 11,
    gap: 10,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  grow: { flex: 1, gap: 4 },
  tile: {
    width: 42,
    height: 42,
    borderRadius: 9,
    backgroundColor: colors.pale,
    alignItems: "center",
    justifyContent: "center",
  },
  iconButton: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.pale,
  },
  bar: { backgroundColor: "#E1E6E3", borderRadius: 4, height: 7 },
  notice: {
    color: colors.muted,
    padding: 13,
    backgroundColor: colors.white,
    borderRadius: 9,
  },
  warning: { color: colors.amber, backgroundColor: colors.warning },
  error: { color: colors.red, backgroundColor: colors.pink },
});
