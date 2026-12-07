import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Button, colors, Icon, IconButton, InventoryFeedback, Notice, Screen, styles } from '../../components/ui';
import { api, type Category, errorMessage } from '../../lib/api';
import { useInventory } from '../../lib/inventory';

export default function Categories() {
  const { data, refresh } = useInventory();
  const deleting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function remove(category: Category) {
    if (deleting.current) return;
    deleting.current = true;
    setBusy(true);
    setError('');
    try {
      await api('/categories/' + category.id, 'DELETE');
      await refresh();
      Alert.alert('Categoria excluída');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      deleting.current = false;
      setBusy(false);
    }
  }
  return <Screen refreshable>
    <Text style={styles.muted}>Organize seus produtos</Text>
    <InventoryFeedback />
    {!!error && <Notice kind="error" message={error} />}
    {data?.categories.map(category => <View key={category.id} style={[styles.card, styles.row]}>
      <View style={styles.tile}><Icon name="pricetag-outline" size={23} color={colors.green} /></View>
      <View style={styles.grow}>
        <Text style={styles.label}>{category.name}</Text>
        <Text style={styles.muted}>{category._count.products} {category._count.products === 1 ? 'produto' : 'produtos'}</Text>
      </View>
      <IconButton label={`Editar ${category.name}`} icon="pencil-outline" disabled={busy}
        onPress={() => router.push({ pathname: '/categoria', params: { id: category.id } })} />
      <IconButton label={`Excluir ${category.name}`} icon="trash-outline" disabled={busy} danger onPress={() => {
        if (category._count.products > 0) {
          Alert.alert('Categoria com produtos', 'Mova ou exclua os produtos vinculados antes de remover esta categoria.');
          return;
        }
        Alert.alert('Excluir categoria?', category.name, [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Excluir', style: 'destructive', onPress: () => void remove(category) },
        ]);
      }} />
    </View>)}
    {data?.categories.length === 0 && <Notice message="Cadastre uma categoria para organizar seus produtos." />}
    <Button label="Nova categoria" icon="add" disabled={busy} onPress={() => router.push('/categoria')} />
  </Screen>;
}
