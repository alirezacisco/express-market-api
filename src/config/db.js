import mongoose from "mongoose";

async function connectDB(DBstring) {
  try {
    await mongoose.connect(DBstring);
    console.log('Database connection successful!');
  } catch(err) {
    console.log('Database connection failed!', err);
  }
}

export default connectDB;