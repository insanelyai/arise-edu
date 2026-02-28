import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Just return a success message to confirm the API route works
    // The actual PDF generation will happen client-side
    return NextResponse.json({ 
      message: "This API route is working. PDF generation will happen in the browser." 
    });
  } catch (error) {
    console.error('Error in PDF test route:', error);
    return NextResponse.json({ 
      error: 'Test failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 