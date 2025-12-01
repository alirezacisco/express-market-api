import catchFunc from "../utils/catchFunc.js";
import ErrClass from "../utils/ErrClass.js";
import CartService from "../services/cart.service.js";


export const getCart = catchFunc(async (req, res, next) => {
  const cart = await CartService.getCart(req.user);

  res.status(200).json({
    status: 'success',
    data: {
      cart
    }
  });
});

export const addToCart = catchFunc(async (req, res, next) => {
  if (!req.body.productId || !req.body.quantity) {
    return next(new ErrClass('please provide productId & quantity!', 400));
  }
  const cart = await CartService.addToCart(req.user, req.body);

  res.status(200).json({
    status: 'success',
    data: {
      cart
    }
  });
});

export const updateCart = catchFunc(async (req, res, next) => {
  if (!req.body.quantity) {
    return next(new ErrClass('please provide quantity!', 400));
  }
  const cart = await CartService.updateCart(req.user, req.body, req.params.id);

  res.status(200).json({
    status: 'success',
    data: {
      cart
    }
  });
});

export const deleteItem = catchFunc(async (req, res, next) => {

  const cart = await CartService.deleteItem(req.user, req.params.id);

  res.status(200).json({
    status: 'success',
    data: {
      cart
    }
  });
});

export const deleteCart = catchFunc(async (req, res, next) => {
  const cart = await CartService.deleteCart(req.user);

  res.status(200).json({
    status: 'success',
    data: {
      cart
    }
  })
});