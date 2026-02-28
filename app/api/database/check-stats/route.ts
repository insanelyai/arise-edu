import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';

// GET - Check all user stats data directly
export async function GET(req: NextRequest) {
  try {
    const collections = await getCollections();
    
    // Get all user stats
    const allStats = await collections.userStats.find({}).toArray();
    console.log('Total user stats records:', allStats.length);
    
    // Format the response data
    const statsData = allStats.map(stat => ({
      _id: stat._id.toString(),
      userId: stat.userId,
      totalCoins: stat.totalCoins,
      coins: (stat as any).coins, // Check if this field exists
      // Include all other fields that might be present
      ...Object.keys(stat)
        .filter(key => !['_id', 'userId', 'totalCoins', 'coins'].includes(key))
        .reduce((obj, key) => {
          obj[key] = (stat as any)[key];
          return obj;
        }, {} as Record<string, any>)
    }));
    
    // Get all users to cross reference
    const allUsers = await collections.users.find({}).toArray();
    const usersData = allUsers.map(user => ({
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
    }));
    
    return NextResponse.json({
      success: true,
      stats: {
        count: allStats.length,
        data: statsData
      },
      users: {
        count: allUsers.length,
        data: usersData
      }
    });
  } catch (error) {
    console.error('Error checking stats data:', error);
    return NextResponse.json(
      { error: 'Failed to check stats data' },
      { status: 500 }
    );
  }
} 