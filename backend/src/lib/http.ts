import { ZodError, z } from 'zod';
import { Prisma } from '@/generated/prisma/client';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const counter = z.number().int().min(0).max(2147483647);
export const idSchema = counter.min(1);

export function parseId(id: string) {
  if (!/^\d+$/.test(id)) throw new ApiError(400, 'Identificador inválido.');
  return idSchema.parse(Number(id));
}

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, 'Envie um objeto JSON válido.');
  }
}

export async function respond(run: () => Promise<unknown>, status = 200) {
  try {
    const result = await run();
    return status === 204 ? new Response(null, { status }) : Response.json(result, { status });
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json({ message: error.message }, { status: error.status });
    }
    if (error instanceof ZodError) {
      const field = error.issues[0]?.path.join('.');
      return Response.json({ message: field ? `Verifique o campo ${field}.` : 'Dados inválidos.' }, { status: 400 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        return Response.json({ message: 'Já existe uma categoria com esse nome.' }, { status: 409 });
      }
      if (error.code === 'P2003') {
        return Response.json({ message: 'A operação conflita com o vínculo entre produto e categoria.' }, { status: 409 });
      }
      if (error.code === 'P2025') {
        return Response.json({ message: 'Registro não encontrado.' }, { status: 404 });
      }
    }
    console.error(error);
    return Response.json({ message: 'Não foi possível concluir a operação.' }, { status: 500 });
  }
}
