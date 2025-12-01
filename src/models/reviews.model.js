import mongoose from "mongoose";
import Product from "./products.model.js";


const reviewSchema = new mongoose.Schema(
  {
    reviewId: String,
    productId: String,
    userId: String,
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    comment: {
      type: String,
      required: [true, 'review must have comment!'],
      maxlength: 200,
      trim: true
    },
    rating: {
      type: Number,
      required: [true, 'review must have rating!'],
      min: 0,
      max: 5
    }
  },
  {
    id: false,
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        delete ret.userId;
        delete ret.__v;
        delete ret._id;
        return ret;
      }
    },
    toObject: { virtuals: true }
  }
);

// indexes
// one review per user and product
reviewSchema.index({ user: 1, productId: 1 }, { unique: true });

// middlewares
// populate
reviewSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'user',
    select: 'username avatar'
  });

  next();
});

// rating calc
reviewSchema.post('save', async function() {
  const product = await Product.findOne({ productId: this.productId });

  const reviewsCount = product.reviewCount
  const newAvg = (product.averageRating * (reviewsCount - 1) + this.rating) / reviewsCount;

  product.averageRating = newAvg
  await product.save();
});

reviewSchema.post('deleteOne', async function() {
  const product = await Product.findOne({ productId: this.getOptions().productId });
  const reviews = product.reviews;

  if (reviews.length === 0) {
    product.averageRating = 0;
  } else {
    const sum = reviews.reduce((a, r) => a + r.rating, 0);
    product.averageRating = sum / reviews.length;
  }

  await product.save();
});

const Review = mongoose.model('Review', reviewSchema);

// export
export default Review;