import { NextResponse } from 'next/server';

// Simple test endpoint to verify app is working
export function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'PDF testing is functional',
    timestamp: new Date().toISOString(),
    clientInfo: 'Try client-side PDF extraction'
  });
} 