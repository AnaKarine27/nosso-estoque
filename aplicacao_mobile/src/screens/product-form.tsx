import { router } from "expo-router";
import { useRef, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import {
  Button,
  colors,
  Field,
  Icon,
  InventoryFeedback,
  Notice,
  Screen,
  styles,
} from "../components/ui";
import { api, errorMessage, type Product, type ProductInput } from "../lib/api";
import { useInventory } from "../lib/inventory";

const maxUnits = 2147483647;

export default function ProductForm({ product }: { product?: Product }) {
  const { data, refresh } = useInventory();
  const [name, setName] = useState(product?.name ?? "");
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [price, setPrice] = useState(product?.price.replace(".", ",") ?? "");
  const [quantity, setQuantity] = useState(String(product?.quantity ?? 0));
  const [minStock, setMinStock] = useState(String(product?.minStock ?? 5));
  const [categoryId, setCategoryId] = useState<number | null>(
    product?.categoryId ?? null,
  );
  const [showCategories, setShowCategories] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const saving = useRef(false);
  const selected = data?.categories.find(
    (category) => category.id === categoryId,
  );

  async function save() {
    if (saving.current) return;
    if (!name.trim()) return setError("Informe o nome do produto.");
    if (!selected) return setError("Selecione uma categoria.");
    const decimal = price.trim().replace(",", ".");
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(decimal))
      return setError("Informe um preço válido, como 6,50.");
    if (
      ![quantity, minStock].every(
        (value) => /^\d+$/.test(value) && Number(value) <= maxUnits,
      )
    ) {
      return setError(
        "Informe números inteiros de 0 a 2.147.483.647 para a quantidade e o estoque mínimo.",
      );
    }

    const photoUrl = imageUrl.trim();

    if (photoUrl) {
      try {
        const url = new URL(photoUrl);

        if (url.protocol !== "http:" && url.protocol !== "https:") {
          return setError(
            "Informe um link de foto que comece com http:// ou https://.",
          );
        }
      } catch {
        return setError("Informe um link de foto válido.");
      }
    }

    const input: ProductInput = {
      name: name.trim(),
      imageUrl: photoUrl || null,
      price: decimal,
      quantity: Number(quantity),
      minStock: Number(minStock),
      categoryId: selected.id,
    };
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      const saved = await api<Product>(
        product ? "/products/" + product.id : "/products",
        product ? "PUT" : "POST",
        input,
      );
      await refresh();
      if (product && router.canGoBack()) router.back();
      else router.replace(`/produto/${saved.id}`);
      Alert.alert(product ? "Produto atualizado" : "Produto cadastrado");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  return (
    <Screen>
      <InventoryFeedback />
      <Field
        label="Nome do produto"
        value={name}
        onChangeText={setName}
        placeholder="Ex.: Arroz 1 kg"
        maxLength={120}
        editable={!busy}
      />
      <View style={styles.field}>
        <Text style={styles.label}>Categoria</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Categoria: ${selected?.name ?? "Selecione a categoria"}`}
          accessibilityState={{
            expanded: showCategories,
            disabled: busy || !data?.categories.length,
          }}
          disabled={busy || !data?.categories.length}
          onPress={() => setShowCategories((value) => !value)}
          style={[styles.input, styles.row]}
        >
          <Text
            style={[
              styles.grow,
              { color: selected ? colors.ink : colors.muted, fontSize: 16 },
            ]}
          >
            {selected?.name ?? "Selecione a categoria"}
          </Text>
          <Icon
            name={showCategories ? "chevron-up" : "chevron-down"}
            color={colors.green}
            size={19}
          />
        </Pressable>
        {showCategories &&
          data?.categories.map((category) => (
            <Pressable
              key={category.id}
              accessibilityRole="button"
              accessibilityState={{ selected: category.id === categoryId }}
              onPress={() => {
                setCategoryId(category.id);
                setShowCategories(false);
              }}
              style={[styles.card, category.id === categoryId && styles.soft]}
            >
              <Text style={styles.label}>{category.name}</Text>
            </Pressable>
          ))}
        {data?.categories.length === 0 && (
          <Button
            label="Cadastrar categoria"
            tone="soft"
            icon="add"
            onPress={() => router.push("/categoria")}
          />
        )}
      </View>
      <Field
        label="Preço (R$)"
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
        placeholder="0,00"
        maxLength={11}
        editable={!busy}
      />
      <Field
        label="Quantidade"
        value={quantity}
        onChangeText={setQuantity}
        keyboardType="number-pad"
        maxLength={10}
        editable={!busy}
      />
      <Field
        label="Estoque mínimo"
        value={minStock}
        onChangeText={setMinStock}
        keyboardType="number-pad"
        maxLength={10}
        editable={!busy}
      />
      <Field
        label="Link da foto (opcional)"
        value={imageUrl}
        onChangeText={setImageUrl}
        placeholder="https://exemplo.com/foto.jpg"
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        editable={!busy}
      />
      {!!error && <Notice message={error} kind="error" />}
      <View style={local.footer}>
        <Button
          label={
            busy
              ? "Salvando…"
              : product
                ? "Salvar alterações"
                : "Salvar produto"
          }
          disabled={busy}
          onPress={save}
        />
      </View>
    </Screen>
  );
}

const local = StyleSheet.create({ footer: { marginTop: 14 } });
