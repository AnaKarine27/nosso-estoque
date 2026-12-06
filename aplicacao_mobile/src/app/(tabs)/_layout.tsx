import { Tabs } from 'expo-router';
import { colors, Icon, type IconName } from '../../components/ui';

const tabs: { name: string; title: string; label: string; icon: IconName }[] = [
  { name: 'index', title: 'NossoEstoque', label: 'Início', icon: 'home-outline' },
  { name: 'produtos', title: 'Produtos', label: 'Produtos', icon: 'cube-outline' },
  { name: 'categorias', title: 'Categorias', label: 'Categorias', icon: 'grid-outline' },
  { name: 'alertas', title: 'Estoque baixo', label: 'Alertas', icon: 'warning-outline' },
];

export default function TabLayout() {
  return <Tabs screenOptions={{
    headerStyle: { backgroundColor: colors.green },
    headerTintColor: colors.white,
    headerTitleStyle: { fontWeight: '800' },
    tabBarActiveTintColor: colors.green,
    tabBarInactiveTintColor: colors.muted,
    tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.line },
    tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
  }}>
    {tabs.map(({ name, title, label, icon }) => <Tabs.Screen key={name} name={name} options={{
      title, tabBarLabel: label,
      tabBarIcon: ({ focused, size }) => <Icon name={icon} color={focused ? colors.green : colors.muted} size={size} />,
    }} />)}
  </Tabs>;
}
