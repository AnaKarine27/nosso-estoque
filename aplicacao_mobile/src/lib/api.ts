export type Product = {
  id: number;
  name: string;
  imageUrl: string | null;
  price: string;
  quantity: number;
  minStock: number;
  categoryId: number;
  category: { id: number; name: string };
};

export type Category = {
  id: number;
  name: string;
  _count: { products: number };
};

export type Dashboard = {
  products: number;
  categories: number;
  lowStock: number;
  outOfStock: number;
  attention: Product[];
};

export type ProductInput = Pick<
  Product,
  "name" | "imageUrl" | "price" | "quantity" | "minStock" | "categoryId"
>;
const baseUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, "");

export async function api<T>(
  path: string,
  method = "GET",
  payload?: object,
  signal?: AbortSignal,
): Promise<T> {
  if (!baseUrl)
    throw new Error(
      "Configure EXPO_PUBLIC_API_URL no arquivo .env do aplicativo.",
    );
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener("abort", abort);
  if (signal?.aborted) abort();
  const timeout = setTimeout(abort, 10000);
  try {
    const response = await fetch(baseUrl + path, {
      method,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(payload && { "Content-Type": "application/json" }),
      },
      body: payload ? JSON.stringify(payload) : undefined,
    });
    if (response.status === 204) return undefined as T;
    const result = await response.json().catch(() => null);
    if (!response.ok)
      throw new Error(
        result?.message || `A API retornou o erro ${response.status}.`,
      );
    if (result === null)
      throw new Error(
        "A API retornou uma resposta inválida. Confira o endereço configurado.",
      );
    return result;
  } catch (error) {
    if (error instanceof TypeError || controller.signal.aborted) {
      throw new Error(
        "Não foi possível conectar à API. Confira o endereço e a rede e tente novamente.",
      );
    }
    throw error;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
  }
}

export const money = (value: string) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value));

export const errorMessage = (error: unknown) =>
  error instanceof Error
    ? error.message
    : "Não foi possível concluir a operação.";
