import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/database';
import { auth } from '@/lib/auth';
import { fraudModel } from '@/lib/ml-model';

export async function GET(request: NextRequest) {
  try {
    // Get token from header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const payload = auth.verifyToken(token);

    if (!payload) {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // Get stats
    const stats = database.getStats(payload.userId);
    const modelInfo = fraudModel.getModelInfo();

    return NextResponse.json(
      {
        success: true,
        stats,
        modelInfo,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[v0] Get stats error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
