import ErrClass from "../utils/ErrClass.js";
import User from "../models/users.model.js";


class PaymentService {
  constructor() {}

  static async payment(query, params) {
    try {
      if (query.success == 0) return 'failed';

      const user = await User.findOne({ userId: query.orderId });
      if (!user) throw new ErrClass('user not found!', 404);
      if (!user.trackId) throw new ErrClass('payment required!', 402);

      if (user.trackId != query.trackId)
        throw new ErrClass('invalid track id!', 400);

      user.wallet[params.currency] += parseInt(params.amount);
      await user.save({ validateBeforeSave: false });

      return 'success';
    } catch(err) {
      throw err;
    }
  }
}

// export

export default PaymentService;