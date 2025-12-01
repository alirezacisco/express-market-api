import express from 'express';

const router = express.Router();

import 
{ createProduct, 
  getProducts, 
  getOneProduct, 
  updateProduct, 
  deleteProduct,
  uploadImages,
  deleteImages } from '../controllers/products.controller.js';

import { auth, restrict } from '../middlewares/auth.middleware.js';

import reviewRouter from '../routes/reviews.routes.js';

// routes

router.use('/:id/reviews', reviewRouter);

router.get('/', getProducts);
router.get('/:id', getOneProduct);

router.use(auth);
// admin routes
router.use(restrict('admin', 'seller'));
router.post('/', createProduct);
router.route('/:id')
  .patch(updateProduct)
  .delete(deleteProduct)
  
router.patch('/:id/images', uploadImages);
router.delete('/:id/images/:field', deleteImages);
// export

export default router;