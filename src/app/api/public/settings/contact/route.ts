import { NextResponse } from 'next/server';
import { handleApiError, serializeDocument } from '@/server/api';
import { getDb } from '@/server/mongodb';

export async function GET() {
  try {
    const db = await getDb();
    const settings = await db.collection<any>('settings').findOne({ _id: 'contact' });
    return NextResponse.json(settings ? serializeDocument(settings) : { whatsappNumber: '' });
  } catch (error) {
    return handleApiError(error);
  }
}
