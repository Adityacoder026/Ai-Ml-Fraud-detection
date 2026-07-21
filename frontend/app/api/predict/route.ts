import { NextRequest, NextResponse } from 'next/server';
import { fraudModel } from '@/lib/ml-model';
import { database, Transaction } from '@/lib/database';
import { auth } from '@/lib/auth';
import { randomBytes } from 'crypto';

export async function POST(request: NextRequest) {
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

    // Get prediction input
    const { amount, merchant, category, hour, day, location } = await request.json();

    // Validation
    if (!amount || !merchant || !category || hour === undefined || day === undefined || !location) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Make prediction
    const prediction = fraudModel.predict({
      amount: parseFloat(amount),
      merchant,
      category,
      hour: parseInt(hour),
      day: parseInt(day),
      location,
    });

    // Save transaction to database
    const transaction: Transaction = {
      id: `txn-${randomBytes(8).toString('hex')}`,
      userId: payload.userId,
      amount: parseFloat(amount),
      merchant,
      category,
      hour: parseInt(hour),
      day: parseInt(day),
      location,
      isFraud: prediction.isFraud,
      confidence: prediction.confidence,
      createdAt: new Date().toISOString(),
    };

    database.createTransaction(transaction);

    return NextResponse.json(
      {
        success: true,
        prediction,
        transaction,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[v0] Prediction error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
