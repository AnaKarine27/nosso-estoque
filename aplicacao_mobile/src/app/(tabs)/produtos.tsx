import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, colors, Icon, InventoryFeedback, Notice, ProductCard, Screen, styles } from '../../components/ui';
import { useInventory } from '../../lib/inventory';

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export default function Products() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const { data } = useInventory();
  const filter = data?.categories.some(category => category.id === selected) ? selected : null;
  const products = data?.products.filter(product =>
    (filter === null || product.categoryId === filter) &&
    normalize(product.name).includes(normalize(search.trim()))
  );
  return <Screen refreshable>
    <View style={[styles.row, styles.input]}>
      <Icon name="search-outline" color={colors.muted} size={20} />
      <TextInput value={search} onChangeText={setSearch} style={[styles.grow, local.search]} placeholder="Buscar produto"
        placeholderTextColor={colors.muted} accessibilityLabel="Buscar produto" />
    </View>
    <InventoryFeedback />
    {data && <>
      <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false}
        contentContainerStyle={local.filters}>
        {[{ id: null, name: 'Todos' }, ...data.categories].map(category => {
          const active = filter === category.id;
          return <Pressable key={category.id ?? 'all'} accessibilityRole="button" accessibilityState={{ selected: active }}
            onPress={() => setSelected(category.id)} style={[local.chip, active && local.active]}>
            <Text style={{ color: active ? colors.white : colors.green }}>{category.name}</Text>
          </Pressable>;
        })}
      </ScrollView>
      {products?.map(product => <ProductCard key={product.id} product={product}
        onPress={() => router.push(`/produto/${product.id}`)} />)}
      {products?.length === 0 && <Notice message={data.products.length ? 'Nenhum produto encontrado.' : 'Cadastre o primeiro produto do estoque.'} />}
      <Button label="Novo produto" icon="add" onPress={() => router.push('/produto/novo')} />
    </>}
  </Screen>;
}

const local = StyleSheet.create({
  search: { minHeight: 44, fontSize: 16, color: colors.ink },
  filters: { gap: 8 },
  chip: { borderRadius: 20, backgroundColor: colors.pale, paddingHorizontal: 15, minHeight: 40, justifyContent: 'center' },
  active: { backgroundColor: colors.green },
});
