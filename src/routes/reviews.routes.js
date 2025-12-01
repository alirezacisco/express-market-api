import { Router } from "express";

const router = Router({ mergeParams: true });

import { auth } from '../middlewares/auth.middleware.js';

import { getReviews, createReview, updateReview, deleteReview } from "../controllers/reviews.controller.js";

// routes
router.use(auth);

router.route('/')
  .get(getReviews)
  .post(createReview)
  .patch(updateReview)
  .delete(deleteReview)

// export
export default router;