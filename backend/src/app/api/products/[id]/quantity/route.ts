import { products } from '@/lib/inventory';
import { parseId, respond } from '@/lib/http';

export function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return respond(async () => products.quantity(request, parseId((await params).id)));
}
