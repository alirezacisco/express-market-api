import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
    },
    quantity: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  {
    id: false,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        delete ret.__v;
        delete ret._id;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
    },
  }
);

const cartSchema = new mongoose.Schema(
  {
    cartId: String,
    userId: String,
    items: [cartItemSchema],
    createdAt: {
      type: Date,
      default: () => new Date(Date.now()),
    },
    updatedAt: Date,
  },
  {
    id: false,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        delete ret.__v;
        delete ret._id;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
    },
  }
);

// indexes
cartSchema.index({ userId: 1 });

// middlewares
cartSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// populate
cartSchema.pre(/^find/, function(next) {
  if (this.getOptions()._skipPopulate) return next();
  this.populate({
    path: 'items.product',
    select: '-createdAt -quantity',
  });

  next();
});
const Cart = mongoose.model("Cart", cartSchema);

export default Cart;
