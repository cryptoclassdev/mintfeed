import { NextResponse } from 'next/server';
import { runIngestionPipeline } from '@/server/ingestion/pipeline';

export async function POST(request: Request) {
  // Verify cron secret in production
  if (process.env.NODE_ENV === 'production') {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    const log = await runIngestionPipeline();
    return NextResponse.json(log);
  } catch (error) {
    console.error('[Ingest] Pipeline crashed:', error);
    return NextResponse.json(
      { error: 'Pipeline failed', message: String(error) },
      { status: 500 }
    );
  }
}

export const maxDuration = 300;
