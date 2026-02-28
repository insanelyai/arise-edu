import mongoose from 'mongoose';
import { connect } from 'mongoose';

if (!process.env.MONGODB_URI) {
  throw new Error('Please add your MongoDB URI to .env.local');
}

// Set up Mongoose connection
const MONGODB_URI = process.env.MONGODB_URI;

// Define User schema to match what's expected in the route
const UserSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  coins: { type: Number, default: 0 },
}, { timestamps: true });

// Add global type declaration
declare global {
  var mongoose: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
}

// Delete all models to prevent OverwriteModelError when hot reloading in development
const models = mongoose.modelNames();
if (models.length > 0) {
  models.forEach(model => {
    if (mongoose.models[model]) {
      delete mongoose.models[model];
    }
  });
}

// Define the User model
const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);

// Connect to MongoDB
let cachedConnection = global.mongoose;

if (!cachedConnection) {
  cachedConnection = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (cachedConnection.conn) {
    return cachedConnection.conn;
  }

  if (!cachedConnection.promise) {
    const opts = {
      bufferCommands: false,
    };

    cachedConnection.promise = connect(MONGODB_URI, opts)
      .then((mongooseInstance) => {
        return mongooseInstance as unknown as typeof mongoose;
      });
  }
  cachedConnection.conn = await cachedConnection.promise;
  return cachedConnection.conn;
}

// Create a Prisma-like API
export const db = {
  user: {
    findUnique: async ({ where }: { where: { userId: string } }) => {
      await dbConnect();
      return UserModel.findOne(where).lean();
    },
    create: async ({ data }: { data: { userId: string; coins: number } }) => {
      await dbConnect();
      return UserModel.create(data);
    },
    update: async ({ 
      where, 
      data 
    }: { 
      where: { userId: string }; 
      data: { coins: { increment: number } } 
    }) => {
      await dbConnect();
      const user = await UserModel.findOne(where);
      if (!user) return null;
      
      if (data.coins && typeof data.coins.increment === 'number') {
        user.coins += data.coins.increment;
      }
      
      return user.save();
    }
  }
}; 