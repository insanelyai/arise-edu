import { NextRequest, NextResponse } from 'next/server';
import { getCollections } from '@/lib/mongodb-collections';
import { ObjectId } from 'mongodb';

// POST - Manually fix Faiz's stats with 25 coins
export async function POST(req: NextRequest) {
  try {
    const collections = await getCollections();
    const results = {
      userStats: null as any,
      coinsDoc: null as any,
      updatedStats: null as any
    };
    
    // Find Faiz's user
    const faizUser = await collections.users.findOne({ 
      email: "faiz.k.moulavi@ARISE.in" 
    });
    
    if (!faizUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    const userId = faizUser._id.toString();
    
    // Find current stats record
    const currentStats = await collections.userStats.findOne({ 
      userId 
    });
    
    results.userStats = currentStats;
    
    // Try to find the document with coins: 25
    const coinsDoc = await collections.userStats.findOne({ 
      coins: 25 
    });
    
    results.coinsDoc = coinsDoc;
    
    // If we found both documents, merge them
    if (currentStats && coinsDoc) {
      const update = await collections.userStats.updateOne(
        { _id: currentStats._id },
        { 
          $set: { 
            totalCoins: 25,
            updatedAt: new Date()
          } 
        }
      );
      
      results.updatedStats = update;
      
      // Delete the duplicate document
      if (coinsDoc._id.toString() !== currentStats._id.toString()) {
        await collections.userStats.deleteOne({ _id: coinsDoc._id });
      }
      
      return NextResponse.json({
        success: true,
        message: 'User stats manually fixed with 25 coins',
        results
      });
    }
    
    // If we only found the user stats, just update coins
    if (currentStats) {
      const update = await collections.userStats.updateOne(
        { _id: currentStats._id },
        { 
          $set: { 
            totalCoins: 25,
            updatedAt: new Date()
          } 
        }
      );
      
      results.updatedStats = update;
      
      return NextResponse.json({
        success: true,
        message: 'User stats updated with 25 coins',
        results
      });
    }
    
    // If we only found the coins document, update it to link to the user
    if (coinsDoc) {
      const update = await collections.userStats.updateOne(
        { _id: coinsDoc._id },
        { 
          $set: { 
            userId,
            totalCoins: 25,
            updatedAt: new Date()
          } 
        }
      );
      
      results.updatedStats = update;
      
      return NextResponse.json({
        success: true,
        message: 'Coins document linked to correct user',
        results
      });
    }
    
    // If neither found, create a new record
    const newStats = {
      userId,
      totalCoins: 25,
      streakDays: 0,
      lastActive: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const inserted = await collections.userStats.insertOne(newStats as any);
    results.updatedStats = inserted;
    
    return NextResponse.json({
      success: true,
      message: 'Created new user stats with 25 coins',
      results
    });
    
  } catch (error) {
    console.error('Error fixing user stats:', error);
    return NextResponse.json(
      { error: 'Failed to fix user stats' },
      { status: 500 }
    );
  }
} 