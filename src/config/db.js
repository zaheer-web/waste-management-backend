import mongoose from 'mongoose';

export async function connectDB() {
  if (!process.env.MONGODB_URI) {
    console.log('MONGODB_URI not set; using local JSON enquiry storage.');
    return false;
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected');
  return true;
}
