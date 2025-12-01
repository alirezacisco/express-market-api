import ErrClass from '../utils/ErrClass.js';
import catchFunc from '../utils/catchFunc.js';
import ReviewService from '../services/reviews.service.js';


export const getReviews = catchFunc(async (req, res, next) => {
  const reviews = await ReviewService.getReviews(req.params.id);

  res.status(200).json({
    status: 'success',
    data: {
      reviews
    }
  });
});

export const createReview = catchFunc(async (req, res, next) => {
  if (!req.body.comment || !req.body.rating)
    return next(new ErrClass('please provide comment & rating!', 400));

  const review = await ReviewService.createReview(req.params.id, req.body, req.user);

  res.status(201).json({
    status: 'success',
    data: {
      review
    }
  });
});

export const updateReview = catchFunc(async (req, res, next) => {
  if (!req.body.comment && !req.body.rating)
    return next(new ErrClass('please provide atlease one field to update!', 400));

  const review = await ReviewService.updateReview(req.params.id, req.body, req.user);

  res.status(200).json({
    status: 'success',
    data: {
      review
    }
  });
});

export const deleteReview = catchFunc(async (req, res, next) => {
  const message = await ReviewService.deleteReview(req.params.id, req.user);

  res.status(204).json({
    status: 'success',
    message
  });
});