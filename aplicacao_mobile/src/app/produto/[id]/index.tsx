import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";
import {
  Button,
  colors,
  ProductPhoto,
  IconButton,
  Notice,
  Screen,
  styles,
  Title,
} from "../../../components/ui";
import { api, errorMessage, money, type Product } from "../../../lib/api";
import { useInventory } from "../../../lib/inventory";
import { useRecord } from "../../../lib/use-record";

export default function ProductDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const path = "/products/" + id;
  const { record, setRecord, error, retry } = useRecord<Product>(path);
  const { refresh } = useInventory();
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const mutating = useRef(false);

  async function mutate(delta?: -1 | 1) {
    if (mutating.current) return;
    mutating.current = true;
    setBusy(true);
    setActionError("");
    try {
      if (delta === undefined) {
        await api(path, "DELETE");
        await refresh();
        if (router.canGoBack()) router.back();
        else router.replace("/produtos");
        Alert.alert("Produto excluído");
      } else {
        setRecord(await api<Product>(path + "/quantity", "PATCH", { delta }));
        await refresh();
      }
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      mutating.current = false;
      setBusy(false);
    }
  }

  if (error || !record || record.id !== Number(id))
    return (
      <Screen>
        {error ? (
          <>
            <Notice message={error} kind="error" />
            <Button label="Tentar novamente" onPress={retry} tone="soft" />
          </>
        ) : (
          <ActivityIndicator color={colors.green} />
        )}
      </Screen>
    );

  return (
    <Screen>
      <View style={local.illustration}>
        <ProductPhoto
          key={record.imageUrl ?? "sem-foto"}
          uri={record.imageUrl}
          name={record.name}
          large
        />
      </View>
      <View style={styles.field}>
        <Title>{record.name}</Title>
        <Text style={styles.muted}>{record.category.name}</Text>
        <Text style={local.price}>{money(record.price)}</Text>
      </View>
      {record.quantity <= record.minStock && (
        <Notice
          kind="warning"
          message={
            record.quantity === 0
              ? "Atenção: produto sem estoque"
              : "Atenção: estoque baixo"
          }
        />
      )}
      <Text style={styles.label}>Quantidade disponível</Text>
      <View style={local.counter}>
        <IconButton
          label="Diminuir quantidade"
          icon="remove"
          disabled={busy || record.quantity === 0}
          onPress={() => void mutate(-1)}
        />
        <Text accessibilityLiveRegion="polite" style={local.quantity}>
          {record.quantity}
        </Text>
        <IconButton
          label="Aumentar quantidade"
          icon="add"
          disabled={busy || record.quantity === 2147483647}
          onPress={() => void mutate(1)}
        />
      </View>
      <Text style={styles.muted}>Estoque mínimo: {record.minStock} un.</Text>
      {!!actionError && <Notice message={actionError} kind="error" />}
      <Button
        label="Editar produto"
        disabled={busy}
        onPress={() => router.push(`/produto/${id}/editar`)}
      />
      <Button
        label="Excluir produto"
        disabled={busy}
        tone="danger"
        onPress={() =>
          Alert.alert("Excluir produto?", record.name, [
            { text: "Cancelar", style: "cancel" },
            {
              text: "Excluir",
              style: "destructive",
              onPress: () => void mutate(),
            },
          ])
        }
      />
    </Screen>
  );
}

const local = StyleSheet.create({
  illustration: {
    minHeight: 125,
    borderRadius: 12,
    backgroundColor: colors.pale,
    alignItems: "center",
    justifyContent: "center",
  },
  price: { fontSize: 25, fontWeight: "800", color: colors.green },
  counter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  quantity: {
    minWidth: 55,
    textAlign: "center",
    color: colors.ink,
    fontWeight: "800",
    fontSize: 24,
  },
});
