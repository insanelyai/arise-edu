import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

// GET - Debug the session structure and return it safely
export async function GET(req: NextRequest) {
  try {
    // Get the authenticated user token
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token) {
      return NextResponse.json({ 
        error: 'No session found, please login first' 
      }, { status: 401 });
    }
    
    // Send back a clean version of the session without sensitive information
    const safeSession = {
      userId: token.userId || null,
      name: token.name || null,
      email: token.email || null,
      sessionId: token.sessionToken ? "(exists)" : "(not found)",
      tokenKeys: Object.keys(token),
    };
    
    return NextResponse.json({
      success: true,
      session: safeSession
    });
    
  } catch (error) {
    console.error('Error debugging session:', error);
    return NextResponse.json({ 
      error: 'Failed to debug session' 
    }, { status: 500 });
  }
} 