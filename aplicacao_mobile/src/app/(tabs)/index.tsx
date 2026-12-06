import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button, colors, InventoryFeedback, Notice, ProductCard, Screen, styles, Title } from '../../components/ui';
import { useInventory } from '../../lib/inventory';

export default function Home() {
  const { data } = useInventory();
  const summary = data?.dashboard;
  return <Screen refreshable>
    <View style={styles.field}>
      <Title>Visão geral</Title>
      <Text style={styles.muted}>Acompanhe seu estoque</Text>
    </View>
    <InventoryFeedback />
    {summary && <>
      <View style={local.grid}>
        {[
          { label: 'Produtos', amount: summary.products, warning: false },
          { label: 'Categorias', amount: summary.categories, warning: false },
          { label: 'Estoque baixo', amount: summary.lowStock, warning: true },
          { label: 'Sem estoque', amount: summary.outOfStock, warning: true },
        ].map(({ label, amount, warning }) => <View key={label} style={[local.metric, warning && local.metricWarning]}>
          <Text style={[local.count, warning && local.countWarning]}>{amount}</Text>
          <Text style={styles.muted}>{label}</Text>
        </View>)}
      </View>
      <Button label="Cadastrar produto" icon="add" onPress={() => router.push('/produto/novo')} />
      <Text accessibilityRole="header" style={styles.label}>Atenção ao estoque</Text>
      {summary.attention.map(product => <ProductCard key={product.id} product={product} variant="summary"
        onPress={() => router.push(`/produto/${product.id}`)} />)}
      {summary.attention.length === 0 && <Notice message="Nenhum produto precisa de reposição no momento." />}
      {summary.lowStock > summary.attention.length &&
        <Button label="Ver todos os alertas" tone="soft" onPress={() => router.navigate('/alertas')} />}
    </>}
  </Screen>;
}

const local = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  metric: { flexBasis: '48%', flexGrow: 1, backgroundColor: colors.pale, borderRadius: 10, padding: 15, gap: 3 },
  metricWarning: { backgroundColor: colors.warning },
  count: { fontSize: 29, fontWeight: '800', color: colors.green },
  countWarning: { color: colors.amber },
});
