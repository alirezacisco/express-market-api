import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { promisify } from "util";
import hashToken from "./../utils/hashToken.js";

const sessionSchema = new mongoose.Schema(
  {
    sessionId: String,
    userId: String,
    token: String,
    device: String,
    browser: String,
    createdAt: {
      type: Date,
      default: () => new Date(Date.now()),
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    },
    lastOnline: Date,
  },
  {
    id: false,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        delete ret.__v;
        delete ret._id;
        delete ret.expiresAt;
        delete ret.token;
        return ret;
      }
    },
    toObject: { virtuals: true }
  }
);

// indexes
// TTL index
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// middlewares
sessionSchema.pre("save", async function (next) {
  if (!this.isModified("token")) next();

  this.token = await hashToken(this.token);
  next();
});

const Session = mongoose.model("Session", sessionSchema);

export default Session;