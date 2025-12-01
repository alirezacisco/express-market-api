import { Router } from "express";

const router = Router();

import { auth, restrict } from './../middlewares/auth.middleware.js';

import { checkout, getOrders, getOneOrder, cancelOrder, getOrdersAdmin, getOneAdmin, updateOneAdmin, deleteOrderAdmin } from "../controllers/orders.controller.js";

// routes

router.use(auth);
// user
router.post('/', checkout);
router.get('/me', getOrders);

router.get('/me/:id', getOneOrder);
router.patch('/me/:id/cancel', cancelOrder);

// // admin
router.use(restrict('admin'));

router.get('/', getOrdersAdmin);
router.route('/:id')
  .get(getOneAdmin)
  .patch(updateOneAdmin)
  .delete(deleteOrderAdmin);

// export

export default router;