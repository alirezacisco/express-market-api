import fs from 'fs/promises';
import path from 'path';
import User from '../models/users.model.js';
import Session from '../models/session.model.js';
import ErrClass from '../utils/ErrClass.js';
import EmailHandler from '../utils/emailHandler.js';
import { promisify } from 'util';
import jwt from 'jsonwebtoken';


function filterBody(body, fields) {
  let obj = {};
  const keys = Object.keys(body);
  for (let key of keys) {
    if (fields.includes(key)) {
      obj[key] = body[key];
    }
  }
  return obj;
}

function createUpdateToken(payload) {
  const token = jwt.sign(payload, process.env.UPDATE_TOKEN_SECRET, { expiresIn: process.env.UPDATE_TOKEN_EXPIRE, algorithm: 'HS256' });
  return token;
}

class UserService {
  constructor() {}
  // user
  static async updateMe(body, user)  {
    try {
      const filtered = filterBody(body, ['firstname', 'lastname', 'username']);
      const updated = await User.findOneAndUpdate({ userId: user.userId }, filtered, { new: true, runValidators: true });
      
      return updated;
    } catch(err) {
      throw err;
    }
  }

  static async deleteMe(user) {
    try {
      await User.findOneAndUpdate({ userId: user.userId }, { active: false });
      await Session.deleteMany({ userId: user.userId });
      return 'user successfully deleted!';
    } catch(err) {
      throw err;
    }
  }

  static async updateEmail(email, user) {
    try {
      const isAlready = await User.findOne({ email: email });
      if (isAlready) throw new ErrClass('email already used!', 400);
      const token = createUpdateToken({ email: email, userId: user.userId });

      const emailHandler = new EmailHandler();
      const subject = `email update verification link! <express-market> will expire in 10m`;
      const message = `hi, if you requested to change your email, submit a PATCH request at:\n\n${process.env.URL}/api/v1/users/profile/verify-email?token=${token}\n\nif you didn't requested this, please ignore this email.`;
      
      await emailHandler.sendEmail(email, subject, message);

      return 'an email verification link sent to your new email!';
    } catch(err) {
      throw err;
    }
  }

  static async verifyEmail(token, user) {
    try {
      const payload = await promisify(jwt.verify)(token, process.env.UPDATE_TOKEN_SECRET);
      const updated = await User.findOneAndUpdate({ userId: user.userId }, { email: payload.email }, { new: true, runValidators: true });

      return updated;
    } catch(err) {
      throw err;
    }
  }

  static async uploadAvatar(id, fileName) {
    try {
      const path = `/uploads/avatars/${fileName}`;
      const user = await User.findOneAndUpdate({ userId: id }, { avatar: path }, { new: true });

      return user;
    } catch(err) {
      throw err;
    }
  }

  static async deleteAvatar(id) {
    try {
      const user = await User.findOne({ userId: id });
      if (user.avatar === '-')
        throw new ErrClass('you dont have any avatar yet!', 400);

      const fullPath = path.join(process.cwd(), user.avatar);

      await fs.unlink(fullPath);
      user.avatar = '-';
      await user.save({ validateBeforeSave: false });
      
      return user;
    } catch(err) {
      throw err;
    }
  }
  // admin
  static async getAllUsers() {
    try {
      const users = await User.find();

      return users;
    } catch(err) {
      throw err;
    }
  }

  static async getOneUser(id) {
    try {
      const user = await User.findOne({ userId: id });

      if (!user) throw new ErrClass('user not found!', 404);

      return user;
    } catch(err) {
      throw err;
    }
  }

  static async updateUser(id, body) {
    try {
      const updatedUser = await User.findOneAndUpdate(
        { userId: id },
        body,
        { new: true, runValidators: true }
      );
      if (!updatedUser) throw new ErrClass('user not found!', 404);

      return updatedUser;
    } catch(err) {
      throw err;
    }
  }

  static async deleteUser(id) {
    try {
      await User.findOneAndDelete({ userId: id });
    } catch(err) {
      throw err;
    }
  }
}

export default UserService;