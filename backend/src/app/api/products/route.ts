import { products } from '@/lib/inventory';
import { respond } from '@/lib/http';

export function GET(request: Request) {
  return respond(() => products.list(request));
}

export function POST(request: Request) {
  return respond(() => products.save(request), 201);
}
