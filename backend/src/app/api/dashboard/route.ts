import { dashboard } from '@/lib/inventory';
import { respond } from '@/lib/http';

export function GET() {
  return respond(dashboard);
}
