import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function unauthorized() {
  return jsonError('Unauthorized', 401);
}

export function notFound(message = 'Not found') {
  return jsonError(message, 404);
}

export function handleApiError(error: unknown) {
  console.error(error);
  if (error instanceof ZodError) {
    return jsonError(error.issues.map((issue) => issue.message).join(', '), 400);
  }
  if (error instanceof Error && error.message.includes('not configured')) {
    return jsonError(error.message, 500);
  }
  return jsonError('Internal server error', 500);
}

export function serializeDocument<T extends { _id?: unknown }>(document: T) {
  const { _id, ...rest } = document;
  return {
    ...rest,
    id: typeof _id === 'string' ? _id : String(_id),
  };
}

export function parsePagination(url: URL, defaultLimit = 10, maxLimit = 50) {
  const page = Math.max(Number(url.searchParams.get('page') || '1') || 1, 1);
  const requestedLimit = Number(url.searchParams.get('limit') || defaultLimit) || defaultLimit;
  const limit = Math.min(Math.max(requestedLimit, 1), maxLimit);
  return { page, limit, skip: (page - 1) * limit };
}

export function paginated<T>(items: T[], total: number, page: number, limit: number) {
  return {
    items,
    total,
    page,
    limit,
    hasMore: page * limit < total,
  };
}
