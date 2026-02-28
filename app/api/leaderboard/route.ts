import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';
import { ObjectId } from 'mongodb';

// Interface for user document
interface User {
  _id: ObjectId;
  name: string;
  email: string;
  image?: string;
}

// GET - Fetch leaderboard data (top users by coins)
export async function GET(req: NextRequest) {
  try {
    const collections = await getCollections();
    
    // Get limit from query parameters, default to 10 if not provided
    const limit = parseInt(req.nextUrl.searchParams.get('limit') || '10');
    
    // First check userStats directly to see all totalCoins values
    const allStats = await collections.userStats.find({}).toArray();
    console.log('Total userStats records:', allStats.length);
    
    // Map of both userId and email -> coins for quick lookup
    const userCoinsMap: Record<string, number> = {};
    
    // Fill the map with all coin totals
    allStats.forEach(stat => {
      if (stat.userId) {
        // Convert userId to string if it's an ObjectId or other object
        const userIdString = typeof stat.userId === 'string' 
          ? stat.userId 
          : String(stat.userId);
        
        // Check for coins in either totalCoins or coins field
        let coinValue = 0;
        
        // First try totalCoins (standard field from our schema)
        if (typeof stat.totalCoins === 'number') {
          coinValue = stat.totalCoins;
        } 
        // Then try coins (field used in some documents)
        else if (typeof (stat as any).coins === 'number') {
          coinValue = (stat as any).coins;
        }
        
        userCoinsMap[userIdString] = coinValue;
      }
    });
    
    // Get all users
    const allUsers = await collections.users.find({}).toArray();
    console.log('Total users:', allUsers.length);
    
    // Create leaderboard data by joining users with their coins
    const leaderboardEntries: Array<{
      id: string;
      name: string;
      email: string;
      image: string;
      coins: number;
    }> = [];
    
    // Process each user
    allUsers.forEach(user => {
      // Convert ObjectId to string for lookup
      const userIdStr = user._id.toString();
      const userEmail = user.email;
      
      // Check for coins by ObjectId or by email
      let userCoins = userCoinsMap[userIdStr] || 0;
      
      // If no coins found by ObjectId, try searching by email
      if (userCoins === 0 && userEmail && userCoinsMap[userEmail]) {
        userCoins = userCoinsMap[userEmail];
      }
      
      // Include all users
      leaderboardEntries.push({
        id: userIdStr,
        name: user.name || 'Anonymous User',
        email: user.email || '',
        image: user.image || '',
        coins: userCoins
      });
    });
    
    // Sort by coins (highest first) and add rank
    const leaderboardData = leaderboardEntries
      .sort((a, b) => b.coins - a.coins)
      .slice(0, limit)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1
      }));
    
    return NextResponse.json({ 
      success: true, 
      data: leaderboardData 
    });
  } catch (error) {
    console.error('Error fetching leaderboard data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leaderboard data' },
      { status: 500 }
    );
  }
} 