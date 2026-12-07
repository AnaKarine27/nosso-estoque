import { categories } from '@/lib/inventory';
import { respond } from '@/lib/http';

export function GET() {
  return respond(() => categories.list());
}

export function POST(request: Request) {
  return respond(() => categories.save(request), 201);
}
