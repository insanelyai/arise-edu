import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';
import { getToken } from 'next-auth/jwt';

// POST - Create userStats records for all users
export async function POST(req: NextRequest) {
  try {
    // Basic auth check for security
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const collections = await getCollections();
    
    // Get all users
    const allUsers = await collections.users.find({}).toArray();
    console.log('Total users:', allUsers.length);
    
    const results = {
      totalUsers: allUsers.length,
      created: 0,
      updated: 0,
      skipped: 0,
      errors: [] as Array<{
        userId: string;
        error: string;
      }>
    };
    
    // Process each user
    for (const user of allUsers) {
      const userId = user._id.toString();
      
      try {
        // Check if user has stats
        const existingStats = await collections.userStats.findOne({ userId });
        
        if (!existingStats) {
          // Create new stats for user
          await collections.userStats.insertOne({
            userId,
            totalCoins: 0,
            streakDays: 0,
            lastActive: new Date(),
            createdAt: new Date(),
            updatedAt: new Date()
          });
          console.log(`Created new user stats for user ${userId}`);
          results.created++;
        } else if (existingStats.totalCoins === undefined || existingStats.totalCoins === null) {
          // Update stats if totalCoins is undefined
          await collections.userStats.updateOne(
            { userId },
            { 
              $set: { 
                totalCoins: 0,
                updatedAt: new Date()
              } 
            }
          );
          console.log(`Updated existing stats for user ${userId} to set totalCoins to 0`);
          results.updated++;
        } else {
          results.skipped++;
        }
      } catch (error) {
        console.error(`Error processing user ${userId}:`, error);
        results.errors.push({
          userId,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }
    
    return NextResponse.json({
      success: true,
      message: 'User stats creation process completed',
      results
    });
  } catch (error) {
    console.error('Error creating user stats:', error);
    return NextResponse.json(
      { error: 'Failed to create user stats' },
      { status: 500 }
    );
  }
} 