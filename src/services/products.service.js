import fs from 'fs/promises';
import path from 'path';
import { nanoid } from 'nanoid';
import Product from './../models/products.model.js';
import ErrClass from '../utils/ErrClass.js';
import Query from './../utils/query.js';


class ProductService {
  constructor() {}

  static async createProduct(body) {
    try {
      body.productId = nanoid(12);
      const newProduct = await Product.create(body);
      return newProduct;
    } catch(err) {
      throw err;
    }
  }

  static async getProducts(queryStr) {
    try {
      const query = new Query(Product.find(), queryStr).filter().sort().limitFields().paginate();

      const products = await query.queryObj;
      return products;
    } catch(err) {
      throw err;
    }
  }

  static async getOneProduct(id) {
    try {
      const product = await Product.findOne({ productId: id });
      if (!product) throw new ErrClass('product not found!', 404);
      return product;
    } catch(err) {
      throw err;
    }
  }

  static async updateProduct(id, body) {
    try {
      let discountExpiry;
      if (body.priceDiscount) {
        if (!body.priceDiscount.amount || !body.priceDiscount.durationDays) {
          throw new ErrClass('please provide amount & durationDays of priceDiscount!', 400);
        }
        discountExpiry = new Date(Date.now() + body.priceDiscount.durationDays * 24 * 60 * 60 * 1000);
        delete body.priceDiscount.durationDays;
        body.priceDiscount.expiresAt = discountExpiry;
      }
      const product = await Product.findOneAndUpdate(
        { productId: id },
        body,
        { new: true, runValidators: true }
      );
      if (!product) throw new ErrClass('product not found!', 404);

      return product;
    } catch(err) {
      throw err;
    }
  }

  static async deleteProduct(id) {
    try {
      await Product.findOneAndDelete({ productId: id });
    } catch(err) {
      throw err;
    }
  }

  static async uploadImages(id, files) {
    try {
      const update = {
        coverImage: `/uploads/products/${files.coverImage[0].filename}`,
        images: [
          `/uploads/products/${files.images[0].filename}`,
          `/uploads/products/${files.images[1].filename}`,
          `/uploads/products/${files.images[2].filename}`
        ]
      };
      const product = await Product.findOneAndUpdate({ productId: id }, update, { new: true });

      return product;
    } catch(err) {
      throw err;
    }
  }

  static async deleteImages(id, field) {
    try {
      const product = await Product.findOne({ productId: id });
      if (!product) throw new ErrClass('product not found!', 404);

      if (field !== 'all') {
        if (product[field] == '-' || product[field].length === 0)
          throw new ErrClass('this product doesnt have any images or coverImage!', 404);
      }

      if (field == 'coverImage') {
        await fs.unlink(path.join(process.cwd(), product[field])).catch((err) => {
          throw new ErrClass('image not found!', 404);
        });
        product[field] = '-';
      } else if (field == 'images') {
        await Promise.all(
          product[field].map(p => 
            fs.unlink(path.join(process.cwd(), p)).catch(() => {})
          )
        );
        product[field] = [];
      } else if (field == 'all') {
        await fs.unlink(path.join(process.cwd(), product.coverImage)).catch((err) => {
          throw new ErrClass('image not found!', 404);
        });
        product.coverImage = '-';
        await Promise.all(
          product.images.map(p => 
            fs.unlink(path.join(process.cwd(), p)).catch(() => {})
          )
        );
        product.images = [];
      } else {
        throw new ErrClass('invalid field name!, only (coverImage, images, all)', 400);
      }
      
      await product.save();
      return product;
    } catch(err) {
      throw err;
    }
  }
}

export default ProductService;