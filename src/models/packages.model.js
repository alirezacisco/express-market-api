import mongoose from "mongoose";

const packageSchema = new mongoose.Schema({
  packageId: String,
  title: {
    type: String,
    required: true
  },
  currency: {
    type: String,
    enum: ['cash', 'gem'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 1
  },
  realPrice: {
    type: Number,
    required: true,
    min: 0
  },
  active: {
    type: Boolean,
    default: true
  }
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
  toObject: { virtuals: true }
});

// indexes
packageSchema.index({ packageId: 1 });

const Package = mongoose.model('Package', packageSchema);

// export

export default Package;