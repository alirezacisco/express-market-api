import ErrClass from "../utils/ErrClass.js";
import Review from "../models/reviews.model.js";
import Product from '../models/products.model.js';
import Order from '../models/orders.model.js';
import { nanoid } from "nanoid";


class ReviewService {
  constructor() {}

  static async getReviews(productId) {
    try {
      const reviews = await Review.find({ productId });

      return reviews;
    } catch(err) {
      throw err;
    }
  }

  static async createReview(productId, body, user) {
    try {
      const product = await Product.findOne({ productId });
      if (!product) throw new ErrClass('product not found!', 404);

      const order = await Order.findOne({ userId: user.userId, 'items.product': product._id });
      if (!order || order.orderStatus !== 'successful')
        throw new ErrClass('you must buy this product first!', 403);

      const reviewObj = {
        reviewId: nanoid(12),
        productId: product.productId,
        userId: user.userId,
        user: user._id,
        comment: body.comment,
        rating: body.rating
      }

      const review = await Review.create(reviewObj);
      const populatedReview = await Review.findOne({ userId: user.userId });

      return populatedReview;
    } catch(err) {
      throw err;
    }
  }

  static async updateReview(productId, body, user) {
    try {
      const product = await Product.findOne({ productId });
      if (!product) throw new ErrClass('product not found!', 404);

      const { comment, rating } = body;

      const review = await Review.findOne(
        { userId: user.userId, productId: product.productId }, 
      );
      if (!review) throw new ErrClass('you dont have review on this product!', 400);

      review.comment = comment || review.comment;
      review.rating = rating || review.rating;

      await review.save({ validateBeforeSave: true });

      return review;
    } catch(err) {
      throw err;
    }
  }

  static async deleteReview(productId, user) {
    try {
      const product = await Product.findOne({ productId });
      if (!product) throw new ErrClass('product not found!', 404);

      const review = await Review.deleteOne({ productId: product.productId, userId: user.userId }).setOptions({ productId: product.productId });

      return 'review deleted!';
    } catch(err) {
      throw err;
    }
  }
}

// export
export default ReviewService;