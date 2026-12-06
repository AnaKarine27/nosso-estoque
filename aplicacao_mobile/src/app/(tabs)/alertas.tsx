import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { colors, Icon, InventoryFeedback, Notice, ProductCard, Screen, styles } from '../../components/ui';
import { useInventory } from '../../lib/inventory';

export default function Alerts() {
  const { data } = useInventory();
  const alerts = data?.alerts;
  return <Screen refreshable>
    <InventoryFeedback />
    {alerts && (alerts.length === 0 ? <Notice message="Nenhum produto em alerta de estoque." /> : <>
      <View style={[styles.card, styles.warning]}>
        <View style={styles.row}>
          <Icon name="warning-outline" color={colors.amber} size={25} />
          <Text style={[styles.label, { color: colors.amber }]}>
            {alerts.length} {alerts.length === 1 ? 'produto em alerta' : 'produtos em alerta'}
          </Text>
        </View>
        <Text style={{ color: colors.amber }}>Verifique a necessidade de reposição.</Text>
      </View>
      {alerts.map(product => <ProductCard key={product.id} product={product} variant="alert"
        onPress={() => router.push(`/produto/${product.id}`)} />)}
    </>)}
  </Screen>;
}
