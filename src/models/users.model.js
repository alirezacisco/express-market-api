import mongoose from "mongoose";
import validator from "validator";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
    },
    firstname: {
      type: String,
      required: [true, "user must have firstname!"],
      trim: true,
      minlength: 3,
      maxlength: 30,
    },
    lastname: {
      type: String,
      minlength: 3,
      maxlength: 30,
    },
    username: {
      type: String,
      required: [true, "user must have username!"],
      trim: true,
      unique: true,
      maxlength: 25,
      minlength: 5,
    },
    email: {
      type: String,
      required: [true, "user must have email!"],
      trim: true,
      unique: true,
      validate: {
        validator: (email) => validator.isEmail(email),
        message: "email is not valid!",
      },
    },
    avatar: {
      type: String,
      default: "-",
    },
    password: {
      type: String,
      required: [true, "user must have password"],
      minlength: 8,
      maxlength: 24,
    },
    passwordConfirm: {
      type: String,
      required: [true, "please confirm your password!"],
      validate: {
        validator: function (value) {
          return value === this.password;
        },
        message: "passwords not match!",
      },
    },
    phoneNumber: String,
    wallet: {
      cash: {
        type: Number,
        default: 0
      },
      gem: {
        type: Number,
        default: 0
      }
    },
    trackId: Number,
    passwordLastChange: Date,
    createdAt: {
      type: Date,
      default: () => new Date(Date.now()),
    },
    role: {
      type: String,
      default: "user",
      enum: ["user", "admin", "seller"],
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    id: false,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        delete ret.password;
        delete ret.__v;
        delete ret._id;
        delete ret.passwordLastChange;
        delete ret.active;
        delete ret.trackId;
        return ret;
      },
    },
    toObject: { virtuals: true }
  }
);

// indexes

userSchema.index({ userId: 1 });

// middlewares
userSchema.pre(/^find/, function (next) {
  this.find({ active: { $ne: false } });
  next();
});

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) next();

  this.password = await bcrypt.hash(this.password, 12);
  this.passwordConfirm = undefined;
  this.passwordLastChange = Date.now() - 1000;
  next();
});

userSchema.methods.isPasswordChanged = async function (JWTTimestamp) {
  const changedTimestamp = parseInt(
    this.passwordLastChange.getTime() / 1000,
    10
  );
  return JWTTimestamp < changedTimestamp;
};

const User = mongoose.model("User", userSchema);

export default User;
