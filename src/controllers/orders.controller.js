import catchFunc from "../utils/catchFunc.js";
import ErrClass from "../utils/ErrClass.js";
import OrderService from "../services/orders.service.js";


export const checkout = catchFunc(async (req, res, next) => {
  if (!req.body.phone || !req.body.city || !req.body.street || !req.body.postalCode) {
    return next(new ErrClass('please provide phone, city, street & postalCode in the body!', 400));
  }
  const order = await OrderService.checkout(req.user, req.body);

  res.status(200).json({
    status: 'success',
    data: {
      order
    }
  });
});

export const getOrders = catchFunc(async (req, res, next) => {
  const orders = await OrderService.getOrders(req.user, req.query);

  res.status(200).json({
    status: 'success',
    data: {
      orders
    }
  });
});

export const getOneOrder = catchFunc(async (req, res, next) => {
  const order = await OrderService.getOne(req.params.id, req.user);

  res.status(200).json({
    status: 'success',
    data: {
      order
    }
  });
});

export const cancelOrder = catchFunc(async (req, res, next) => {
  const order = await OrderService.cancelOrder(req.params.id, req.user);

  res.status(200).json({
    status: 'success',
    data: {
      order
    }
  });
});

// admin routes

export const getOrdersAdmin = catchFunc(async (req, res, next) => {
  const orders = await OrderService.getOrdersAdmin(req.query);

  res.status(200).json({
    status: 'success',
    data: {
      orders
    }
  });
});

export const getOneAdmin = catchFunc(async (req, res, next) => {
  const order = await OrderService.getOneAdmin(req.params.id);

  res.status(200).json({
    status: 'success',
    data: {
      order
    }
  });
});

export const updateOneAdmin = catchFunc(async (req, res, next) => {
  const order = await OrderService.updateOneAdmin(req.params.id, req.body);

  res.status(200).json({
    status: 'success',
    data: {
      order
    }
  });
});

export const deleteOrderAdmin = catchFunc(async (req, res, next) => {
  const order = await OrderService.deleteOrderAdmin(req.params.id);

  res.status(204).json({
    status: 'success',
    data: null
  })
});