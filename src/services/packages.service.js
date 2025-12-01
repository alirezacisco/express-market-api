import ErrClass from "../utils/ErrClass.js";
import Query from "../utils/query.js";
import Package from "../models/packages.model.js";
import User from "../models/users.model.js";
import { nanoid } from "nanoid";
import axios from "axios";


class PackageService {
  constructor() {}

  static async getPackages(queryStr) {
    try {
      const query = new Query(Package.find(), queryStr).filter().sort().limitFields().paginate()
      const packages = await query.queryObj;

      return packages;
    } catch(err) {
      throw err;
    }
  }

  static async getOnePackage(id) {
    try {
      const pkg = await Package.findOne({ packageId: id });
      if (!pkg) throw new ErrClass('package not found!', 404);

      return pkg;
    } catch(err) {
      throw err;
    }
  }

  static async createPackage(body) {
    try {
      const { title, currency, amount, realPrice } = body;
      const pkg = {
        packageId: nanoid(12),
        title,
        currency,
        amount,
        realPrice
      }
      const pakg = await Package.create(pkg);

      return pakg;
    } catch(err) {
      throw err;
    }
  }

  static async updatePackage(id, body) {
    try {
      const pkg = await Package.findOneAndUpdate({ packageId: id }, body, { runValidators: true, new: true });

      return pkg;
    } catch(err) {
      throw err;
    }
  }

  static async deletePackage(id) {
    try {
      await Package.findOneAndDelete({ packageId: id });

      return 'package deleted successfully!';
    } catch(err) {
      throw err;
    }
  }

  static async buyPackage(id, body, user) {
    try {
      const pkg = await Package.findOne({ packageId: id });
      if (!pkg) throw new ErrClass('package not found!', 404);

      const res = await axios.post('https://gateway.zibal.ir/v1/request', {
        merchant: 'zibal',
        amount: pkg.realPrice,
        callbackUrl: `${process.env.URL}/api/v1/payment/${pkg.currency}/${pkg.amount}`,
        orderId: user.userId
      });
      
      await User.findOneAndUpdate({ userId: user.userId }, { phoneNumber: body.phoneNumber, trackId: res.data.trackId });

      return res.data.trackId;
    } catch(err) {
      throw err;
    }
  }
}

export default PackageService;