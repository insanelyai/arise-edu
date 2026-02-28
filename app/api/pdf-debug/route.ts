import { NextRequest, NextResponse } from 'next/server';

// Simple debug endpoint to check if PDF API is working
export async function GET(request: NextRequest) {
  // Create diagnostic information
  const diagnosticInfo = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    serverInfo: {
      nodejs: process.version,
      environment: process.env.NODE_ENV,
    },
    modules: {
      pdfParse: typeof require('pdf-parse') !== 'undefined',
    },
    message: 'PDF extraction API debug endpoint is functioning correctly'
  };
  
  // Return as JSON
  return new NextResponse(JSON.stringify(diagnosticInfo), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store, max-age=0',
    },
  });
} 