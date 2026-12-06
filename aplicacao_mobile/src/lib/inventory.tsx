import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { api, type Category, type Dashboard, type Product, errorMessage } from './api';

type Snapshot = { products: Product[]; categories: Category[]; dashboard: Dashboard; alerts: Product[] };
type InventoryState = {
  data: Snapshot | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

const InventoryContext = createContext<InventoryState | null>(null);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Snapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const active = useRef<AbortController | null>(null);
  const refresh = useCallback(async () => {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setLoading(true);
    setError(null);
    try {
      const [products, categories, dashboard, alerts] = await Promise.all([
        api<Product[]>('/products', 'GET', undefined, controller.signal),
        api<Category[]>('/categories', 'GET', undefined, controller.signal),
        api<Dashboard>('/dashboard', 'GET', undefined, controller.signal),
        api<Product[]>('/products/low-stock', 'GET', undefined, controller.signal),
      ]);
      if (!controller.signal.aborted) setData({ products, categories, dashboard, alerts });
    } catch (err) {
      if (!controller.signal.aborted) setError(errorMessage(err));
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    return () => active.current?.abort();
  }, [refresh]);

  return <InventoryContext.Provider value={{ data, loading, error, refresh }}>{children}</InventoryContext.Provider>;
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context) throw new Error('InventoryProvider ausente.');
  return context;
}
