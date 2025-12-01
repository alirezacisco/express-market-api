import ErrClass from "../utils/ErrClass.js";
import Cart from "../models/cart.model.js";
import Product from '../models/products.model.js';
import { nanoid } from "nanoid";


class CartService {
  constructor() {}

  static async getCart(user) {
    try {
      const cart = await Cart.findOne({ userId: user.userId });
      if (!cart) throw new ErrClass('cart is empty!', 404);

      return cart;
    } catch(err) {
      throw err;
    }
  }

  static async addToCart(user, body) {
    try {
      const userId = user.userId;
      const { productId, quantity } = body;

      const product = await Product.findOne({ productId: productId });
      if (!product) throw new ErrClass('product not found!', 404);

      if (quantity > product.quantity) throw new ErrClass(`only ${product.quantity} units of this products are available!`, 400);

      let cart = await Cart.findOne({ userId });
      if (!cart) {
        cart = new Cart({
          cartId: nanoid(16),
          userId: userId,
          items: []
        });
      }
      const existingItem = cart.items.find(
        item => item.product.productId === productId
      );
      if (existingItem) {
        existingItem.quantity += quantity || 1;
      } else {
        cart.items.push({
          product: product._id,
          quantity: quantity || 1
        });
      }

      await cart.save({ validateBeforeSave: true });
      const populatedCart = await Cart.findOne({ userId: user.userId });
      return populatedCart;
    } catch(err) {
      throw err;
    }
  }

  static async updateCart(user, body, productId) {
    try {
      const userId = user.userId;
      const { quantity } = body;

      const product = await Product.findOne({ productId });
      if (!product) throw new ErrClass('product is not available!', 404);

      if (quantity > product.quantity) throw new ErrClass(`only ${product.quantity} units of this products are available!`, 400);
      const cart = await Cart.findOne({ userId });
      if (!cart) throw new ErrClass('cart is empty!', 404);

      const item = cart.items.find( item => item.product.productId === productId );
      if (!item) throw new ErrClass('product not found in your cart!', 404);

      item.quantity = quantity;

      await cart.save({ validateBeforeSave: true });
      return cart;
    } catch(err) {
      throw err;
    }
  }

  static async deleteItem(user, productId) {
    try {
      const product = await Product.findOne({ productId });
      if (!product) throw new ErrClass('product is not available!', 404);
      const cart = await Cart.findOne({ userId: user.userId });
      if (!cart) throw new ErrClass('cart is empty!', 404);

      const itemIndex = cart.items.findIndex(item => item.product.productId === productId);
      if (itemIndex === -1) throw new ErrClass('product not found in your cart!', 404);

      cart.items.splice(itemIndex, 1);

      await cart.save({ validateBeforeSave: true });

      return cart;
    } catch(err) {
      throw err;
    }
  }

  static async deleteCart(user) {
    try {
      const cart = await Cart.findOneAndUpdate({ userId: user.userId }, { items: [] }, { new: true });
      if (!cart) throw new ErrClass('cart is empty!', 404);

      return cart;
    } catch(err) {
      throw err;
    }
  }
}

export default CartService;