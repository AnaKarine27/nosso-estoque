import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert } from 'react-native';
import { Button, colors, Field, Notice, Screen } from '../components/ui';
import { api, type Category, errorMessage } from '../lib/api';
import { useInventory } from '../lib/inventory';
import { useRecord } from '../lib/use-record';

export default function CategoryRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { record, error, retry } = useRecord<Category>(id ? '/categories/' + id : null);
  return <Screen>
    <Stack.Screen options={{ title: id ? 'Editar categoria' : 'Nova categoria' }} />
    {id && !record ? error ? <>
      <Notice message={error} kind="error" />
      <Button label="Tentar novamente" onPress={retry} tone="soft" />
    </> : <ActivityIndicator color={colors.green} /> : <CategoryForm key={id ?? 'new'} category={record} />}
  </Screen>;
}

function CategoryForm({ category }: { category: Category | null }) {
  const { refresh } = useInventory();
  const [name, setName] = useState(category?.name ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);

  async function save() {
    if (saving.current) return;
    if (!name.trim()) return setError('Informe o nome da categoria.');
    saving.current = true;
    setBusy(true);
    setError('');
    try {
      await api(category ? '/categories/' + category.id : '/categories', category ? 'PUT' : 'POST', { name: name.trim() });
      await refresh();
      if (router.canGoBack()) router.back();
      else router.replace('/categorias');
      Alert.alert(category ? 'Categoria atualizada' : 'Categoria cadastrada');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }
  return <>
    <Field label="Nome da categoria" value={name} onChangeText={setName} placeholder="Ex.: Alimentos"
      editable={!busy} maxLength={80} autoCapitalize="sentences" />
    {!!error && <Notice message={error} kind="error" />}
    <Button label={busy ? 'Salvando…' : category ? 'Salvar alterações' : 'Salvar categoria'} disabled={busy} onPress={save} />
  </>;
}
