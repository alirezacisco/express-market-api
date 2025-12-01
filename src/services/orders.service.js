import ErrClass from "../utils/ErrClass.js";
import Order from "../models/orders.model.js";
import Cart from '../models/cart.model.js';
import User from '../models/users.model.js';
import Product from "../models/products.model.js";
import { nanoid } from "nanoid";
import Query from '../utils/query.js';


class OrderService {
  constructor() {}

  static async checkout(user, body) {
    try {
      // check if user have cart
      const cart = await Cart.findOne({ userId: user.userId })
      if (!cart || !cart.items[0]) throw new ErrClass('cart is empty!', 404);

      const items = cart.items.map(item => ({
        product: item.product._id,
        price: item.product.finalPrice * item.quantity,
        quantity: item.quantity
      }));
      const totalPrice = items.reduce((sum, item) => sum + item.price, 0);

      const userDoc = await User.findOne({ userId: user.userId });

      const ids = items.map(p => p.product);
      const quantities = items.map(p => p.quantity);

      if (userDoc.wallet.cash < totalPrice) {
        throw new ErrClass(`insufficient balance! cash balance: ${userDoc.wallet.cash}, total cart price: ${totalPrice}`, 402);
      }
      const orderObj = {
        orderId: nanoid(16),
        userId: user.userId,
        items: items,
        totalPrice,
        address: {
          fullname: `${user.firstname} ${user.lastname || ''}`,
          phone: body.phone,
          city: body.city,
          street: body.street,
          postalCode: body.postalCode
        }
      }

      const bulkOps = items.map(p => ({
        updateOne: {
          filter: { _id: p.product },
          update: { $inc: { quantity: -p.quantity }}
        }
      }));
      await Product.bulkWrite(bulkOps);
      
      userDoc.wallet.cash -= totalPrice;
      cart.items = [];
      await userDoc.save({ validateBeforeSave: false });
      await cart.save();

      const order = await Order.create(orderObj);
      const populatedOrder = await Order.findOne({ orderId: order.orderId });

      return populatedOrder;
    } catch(err) {
      throw err;
    }
  }

  static async getOrders(user, queryStr) {
    try {
      const query = new Query(Order.find({ userId: user.userId }), queryStr).filter().limitFields().paginate().sort();

      const orders = await query.queryObj;
      return orders;
    } catch(err) {
      throw err;
    }
  }

  static async getOne(id, user) {
    try {
      const order = await Order.findOne({ userId: user.userId, orderId: id });
      if (!order) throw new ErrClass('order not found!', 404);
      return order;
    } catch(err) {
      throw err;
    }
  }

  static async cancelOrder(id, user) {
    try {
      const order = await Order.findOneAndUpdate({ userId: user.userId, orderId: id}, { orderStatus: 'canceled' }, { new: true });
      if (!order) throw new ErrClass('order not found!', 404);

      return order;
    } catch(err) {
      throw err;
    }
  }

  // admin

  static async getOrdersAdmin(queryStr) {
    try {
      const query = new Query(Order.find(), queryStr).filter().limitFields().sort().paginate();

      const orders = await query.queryObj;

      return orders;
    } catch(err) {
      throw err;
    }
  }

  static async getOneAdmin(id) {
    try {
      const order = await Order.findOne({ orderId: id });
      if (!order) throw new ErrClass('order not found!', 404);

      return order;
    } catch(err) {
      throw err;
    }
  }

  static async updateOneAdmin(id, body) {
    try {
      const order = await Order.findOneAndUpdate({ orderId: id }, body, { new: true, runValidators: true });
      if (!order) throw new ErrClass('order not found!', 404);

      return order;
    } catch(err) {
      throw err;
    }
  }

  static async deleteOrderAdmin(id) {
    try {
      const order = await Order.findOneAndDelete({ orderId: id });

      return order;
    } catch(err) {
      throw err;
    }
  }
}

// export
export default OrderService;