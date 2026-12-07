import { z } from 'zod';
import { db } from './db';
import { ApiError, counter, idSchema, parseId, readJson } from './http';

const units = { quantity: true, minStock: true } as const;

const category = { select: { id: true, name: true } } as const;

const productRelations = { category };

const categoryRelations = { _count: { select: { products: true } } } as const;

const byName = [{ name: 'asc' }, { id: 'asc' }] as const;

const name = (max: number) => z.string().trim().min(1).max(max);

const categoryInput = z.object({ name: name(80) }).strict();

const productInput = z.object({
  name: name(120),
  imageUrl: z.string()
  .trim()
  .url()
  .regex(/^https?:\/\//i)
  .nullable()
  .optional(),
  price: z.string().regex(/^\d{1,8}(\.\d{1,2})?$/),
  quantity: counter,
  minStock: counter,
  categoryId: idSchema,
}).strict();
const quantityInput = z.union([
  z.object({ quantity: counter }).strict(),
  z.object({ delta: z.union([z.literal(-1), z.literal(1)]) }).strict(),
]);

function lowStock(product: { quantity: number; minStock: number }) {
  return product.quantity <= product.minStock;
}

export const products = {
  list(request: Request) {
    const categoryId = new URL(request.url).searchParams.get('categoryId');
    return db().product.findMany({
      where: categoryId === null ? undefined : { categoryId: parseId(categoryId) },
      include: productRelations,
      orderBy: [...byName],
    });
  },
  async get(id: number) {
    const product = await db().product.findUnique({ where: { id }, include: productRelations });
    if (!product) throw new ApiError(404, 'Produto não encontrado.');
    return product;
  },
  async save(request: Request, id?: number) {
    const data = productInput.parse(await readJson(request));
    const selected = await db().category.findUnique({ where: { id: data.categoryId } });
    if (!selected) throw new ApiError(400, 'Selecione uma categoria cadastrada.');
    return id === undefined
      ? db().product.create({ data, include: productRelations })
      : db().product.update({ where: { id }, data, include: productRelations });
  },
  delete(id: number) {
    return db().product.delete({ where: { id } });
  },
  async quantity(request: Request, id: number) {
    const input = quantityInput.parse(await readJson(request));
    if ('quantity' in input) {
      return db().product.update({ where: { id }, data: input, include: productRelations });
    }
    const lower = input.delta < 0 ? 1 : 0;
    const upper = input.delta > 0 ? 2147483646 : 2147483647;
    const { count } = await db().product.updateMany({
      where: { id, quantity: { gte: lower, lte: upper } },
      data: { quantity: { increment: input.delta } },
    });
    const product = await products.get(id);
    if (!count) throw new ApiError(409, 'A quantidade atingiu o limite permitido.');
    return product;
  },
  async alerts() {
    const client = db();
    return client.product.findMany({
      where: { quantity: { lte: client.product.fields.minStock } },
      include: productRelations,
      orderBy: [{ quantity: 'asc' }, ...byName],
    });
  },
};

export const categories = {
  list() {
    return db().category.findMany({ include: categoryRelations, orderBy: [...byName] });
  },
  async get(id: number) {
    const result = await db().category.findUnique({ where: { id }, include: categoryRelations });
    if (!result) throw new ApiError(404, 'Categoria não encontrada.');
    return result;
  },
  async save(request: Request, id?: number) {
    const data = categoryInput.parse(await readJson(request));
    return id === undefined
      ? db().category.create({ data, include: categoryRelations })
      : db().category.update({ where: { id }, data, include: categoryRelations });
  },
  async delete(id: number) {
    const result = await categories.get(id);
    if (result._count.products > 0) {
      throw new ApiError(409, 'Mova ou exclua os produtos vinculados antes de remover esta categoria.');
    }
    return db().category.delete({ where: { id } });
  },
};

export async function dashboard() {
  const client = db();
  const [items, categoryCount, attention] = await client.$transaction([
    client.product.findMany({ select: units }),
    client.category.count(),
    client.product.findMany({
      where: { quantity: { lte: client.product.fields.minStock } },
      include: productRelations,
      orderBy: [{ quantity: 'asc' }, ...byName],
      take: 3,
    }),
  ], { isolationLevel: 'RepeatableRead' });
  return {
    products: items.length,
    categories: categoryCount,
    lowStock: items.filter(lowStock).length,
    outOfStock: items.filter(product => product.quantity === 0).length,
    attention,
  };
}
