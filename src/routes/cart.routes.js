import { Router } from 'express';

const router = Router();

import { getCart, addToCart, updateCart, deleteItem, deleteCart, } from '../controllers/cart.controller.js';

import { auth } from './../middlewares/auth.middleware.js';
// routes

router.use(auth);

router.route('/')
  .get(getCart)
  .post(addToCart)
  .delete(deleteCart)

router.route('/:id')
  .patch(updateCart)
  .delete(deleteItem)

// export
export default router;