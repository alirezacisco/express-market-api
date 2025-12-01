import mongoose from "mongoose";

// schema

const productSchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: [true, "product must have id"],
      unique: true,
    },
    title: {
      type: String,
      required: [true, "product must have name"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "product must have description"],
      trim: true,
      maxlength: 300,
    },
    coverImage: {
      type: String,
      default: "-",
    },
    images: [String],
    price: {
      type: Number,
      required: [true, "product must have price"],
    },
    priceDiscount: {
      amount: {
        type: Number,
        default: 0,
      },
      expiresAt: Date
    },
    quantity: {
      type: Number,
      required: [true, "product must have quantity"],
      min: 1,
    },
    category: {
      type: String,
      required: [true, "product must have category"],
    },
    averageRating: {
      type: Number,
      default: 0
    },
    createdAt: {
      type: Date,
      default: () => new Date(Date.now()),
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
      }
    },
    toObject: { virtuals: true }
  }
);

// index
productSchema.index({ category: 1, price: 1 });

productSchema.virtual("finalPrice").get(function() {
  if (
    this.priceDiscount &&
    this.priceDiscount.amount > 0 &&
    this.priceDiscount.expiresAt &&
    this.priceDiscount.expiresAt > new Date()
  ) {
    return this.price - (this.price * this.priceDiscount.amount) / 100;
  }
  return this.price;
});

// populate
productSchema.virtual('reviewCount', {
  ref: 'Review',
  localField: 'productId',
  foreignField: 'productId',
  count: true
});
productSchema.virtual('reviews', {
  ref: 'Review',
  localField: 'productId',
  foreignField: 'productId'
});

productSchema.pre(/^find/, function(next) {
  this.populate([
    { path: 'reviews' },
    { path: 'reviewCount' }
  ]);
  next();
});

const Product = mongoose.model("Product", productSchema);

// export

export default Product;
