import { products } from '@/lib/inventory';
import { parseId, respond } from '@/lib/http';

type Context = { params: Promise<{ id: string }> };

export function GET(_request: Request, { params }: Context) {
  return respond(async () => products.get(parseId((await params).id)));
}

export function PUT(request: Request, { params }: Context) {
  return respond(async () => products.save(request, parseId((await params).id)));
}

export function DELETE(_request: Request, { params }: Context) {
  return respond(async () => products.delete(parseId((await params).id)), 204);
}
