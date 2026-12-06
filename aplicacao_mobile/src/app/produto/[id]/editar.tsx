import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator } from 'react-native';
import { Button, colors, Notice, Screen } from '../../../components/ui';
import { type Product } from '../../../lib/api';
import { useRecord } from '../../../lib/use-record';
import ProductForm from '../../../screens/product-form';

export default function EditProduct() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { record, error, retry } = useRecord<Product>('/products/' + id);
  
  if (record && record.id === Number(id)) return <ProductForm key={id} product={record} />;
  return <Screen>
    {error ? <>
      <Notice message={error} kind="error" />
      <Button label="Tentar novamente" onPress={retry} tone="soft" />
    </> : <ActivityIndicator color={colors.green} />}
  </Screen>;
}
