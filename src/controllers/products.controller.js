import catchFunc from './../utils/catchFunc.js';
import ErrClass from './../utils/ErrClass.js';
import ProductService from '../services/products.service.js';
import { upload2 } from '../middlewares/upload.middleware.js';
import multer from 'multer';


export const createProduct = catchFunc(async (req, res, next) => {
  if (!req.body) return next(new ErrClass('please provide request body!', 400));
  const newProduct = await ProductService.createProduct(req.body);

  res.status(201).json({
    status: 'success',
    data: {
      product: newProduct
    }
  });
});

export const getProducts = catchFunc(async (req, res, next) => {
  const products = await ProductService.getProducts(req.query);
  
  res.status(200).json({
    status: 'success',
    result: products.length,
    data: {
      products
    }
  });
});

export const getOneProduct = catchFunc(async (req, res, next) => {
  const product = await ProductService.getOneProduct(req.params.id);

  res.status(200).json({
    status: 'success',
    data: {
      product
    }
  });
});

export const updateProduct = catchFunc(async (req, res, next) => {
  const product = await ProductService.updateProduct(req.params.id, req.body);

  res.status(200).json({
    status: 'success',
    data: {
      product
    }
  });
});

export const deleteProduct = catchFunc(async (req, res, next) => {
  await ProductService.deleteProduct(req.params.id);

  res.status(204).json({
    status: 'success',
    data: null
  });
});

export const uploadImages = catchFunc(async (req, res, next) => {
  upload2.fields([
    { name: 'coverImage' , maxCount: 1 },
    { name: 'images', maxCount: 3 }
  ])(req, res, async (err) => {
    if (err && err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE')
        return next(new ErrClass(`file size limit reached! under 5mb`, 400));
      else if (err.code === 'LIMIT_UNEXPECTED_FILE')
        return next(new ErrClass('please upload only 3 images and 1 coverImage', 400));
      else
        return next(err);
    }
    if (req.invalidFiles) {
      return next(new ErrClass(req.invalidFiles.join(', '), 400));
    }
    const product = await ProductService.uploadImages(req.params.id, req.files);
  
    res.status(200).json({
      status: 'success',
      data: {
        product
      }
    });
  });
});

export const deleteImages = catchFunc(async (req, res, next) => {
  if (req.params.field !== 'coverImage' && req.params.field !== 'images' && req.params.field !== 'all')
    return next(new ErrClass('please provide correct field name (only images & coverImage)!', 400));

  const product = await ProductService.deleteImages(req.params.id, req.params.field);

  res.status(200).json({
    status: 'success',
    data: {
      product
    }
  });
});