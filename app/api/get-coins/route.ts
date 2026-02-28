import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { db } from '../../../lib/db';

export async function GET() {
  try {
    // Get session from Next Auth
    const session = await getServerSession();
    
    // Check if user is authenticated
    if (!session || !session.user || !session.user.email) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    
    // Use email as userId
    const userId = session.user.email;

    // Get the current user
    const user = await db.user.findUnique({
      where: {
        userId,
      },
    });

    if (!user) {
      // If user doesn't exist yet, return 0 coins
      return NextResponse.json({ coins: 0 });
    }

    // Return the user's coins
    return NextResponse.json({ coins: user.coins });
  } catch (error) {
    console.error("[GET_COINS]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 