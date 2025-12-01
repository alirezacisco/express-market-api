import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  price: Number,
  quantity: {
    type: Number,
    required: true,
    min: 1
  }
},
{
  id: false,
  toJSON: {
    virtuals: true,
    transform(doc, ret) {
      delete ret.__v,
      delete ret._id
      return ret;
    }
  },
  toObject: {
    virtuals: true
  }
});

const orderSchema = new mongoose.Schema(
  {
    orderId: String,
    userId: String,
    items: [orderItemSchema],
    totalPrice: {
      type: Number,
      required: true,
    },
    address: {
      fullname: String,
      phone: String,
      city: String,
      street: String,
      postalCode: String,
    },
    orderStatus: {
      type: String,
      enum: ["pending", "successful", "canceled", "failed"],
      default: 'pending'
    },
  },
  {
    id: false,
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        delete ret.__v;
        delete ret._id;
        return ret;
      }
    },
    toObject: { virtuals: true}
  }
);

orderSchema.index({ orderId: 1 });
orderSchema.index({ userId: 1, "items.product": 1 });

orderSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'items.product',
    select: '-quantity'
  });
  next();
});

const Order = mongoose.model('Order', orderSchema);

// export
export default Order;