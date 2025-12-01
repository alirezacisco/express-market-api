import ErrClass from "../utils/ErrClass.js";
import catchFunc from "../utils/catchFunc.js";
import PaymentService from "../services/payment.service.js";


export const payment = catchFunc(async (req, res, next) => {
  const result = await PaymentService.payment(req.query, req.params);
  
  if (result === 'failed') {
    res.redirect(`${process.env.URL}/api/v1/payment/failed`);
  } else if (result === 'success') {
    res.redirect(`${process.env.URL}/api/v1/payment/success`);
  }
});

export const success = catchFunc(async (req, res, next) => {
  res.status(200).json({
    status: 'success',
    message: 'payment successful!'
  });
});

export const failed = catchFunc(async (req, res, next) => {
  res.status(402).json({
    status: 'fail',
    message: 'payment failed!'
  });
});