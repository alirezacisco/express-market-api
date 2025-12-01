import User from './../models/users.model.js';
import Session from './../models/session.model.js';
import ErrClass from '../utils/ErrClass.js';
import { nanoid } from 'nanoid';
import jwt from 'jsonwebtoken';
import EmailHandler from './../utils/emailHandler.js'
import { promisify } from 'util';
import bcrypt from 'bcryptjs';
import hashToken from '../utils/hashToken.js';


function createRefreshToken(payload) {
  const token = jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXPIRE, algorithm: 'HS256' });
  return token;
}
function createAccessToken(payload) {
  const token = jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRE, algorithm: 'HS256' });
  return token;
}

function createVerifyToken(payload) {
  const token = jwt.sign(payload, process.env.VERIFY_TOKEN_SECRET, { expiresIn: process.env.VERIFY_TOKEN_EXPIRE, algorithm: 'HS256'});
  return token;
}

function createResetToken(payload) {
  const token = jwt.sign(payload, process.env.RESET_TOKEN_SECRET, { expiresIn: process.env.RESET_TOKEN_EXPIRE, algorithm: 'HS256' });
  return token;
}


class AuthService {
  constructor() {}

  static async signup(email) {
    try {
      const isAlready = await User.findOne({ email });
      if (isAlready) throw new ErrClass('email already used!', 400);

      const token = createVerifyToken({ email });

      const emailHandler = new EmailHandler();
      const subject = `your email verification link <express-market> will expire in 10m`;
      const message = `hi dear!\nif you requested to sign up in express-market, submit a POST request at:\n\n${process.env.URL}/api/v1/auth/verify?token=${token}\n\nif you didn't requested to sign up at express-market please ignore this email!`
      
      await emailHandler.sendEmail(email, subject, message);
      return 'a verification link sent to your email!'
    } catch(err) {
      throw err;
    }
  }

  static async verify(token, firstname, lastname, username, password, passwordConfirm, useragent) {
    try {
      const payload = await promisify(jwt.verify)(token, process.env.VERIFY_TOKEN_SECRET);
      const userInfo = {
        userId: nanoid(16),
        firstname,
        lastname,
        username,
        email: payload.email,
        password,
        passwordConfirm
      }
      const newUser = await User.create(userInfo);
      const refreshToken = createRefreshToken({ userId: userInfo.userId });
      const accessToken = createAccessToken({ userId: userInfo.userId });

      const session = {
        sessionId: nanoid(12),
        userId: userInfo.userId, 
        token: refreshToken,
        device: useragent.os,
        browser: useragent.browser
      }
      await Session.create(session);

      const data = {
        newUser,
        refreshToken,
        accessToken
      }
      return data;
    } catch(err) {
      throw err;
    }
  }

  static async login(email, password, useragent) {
    try {
      const user = await User.findOne({ email });
      if (!user || !await bcrypt.compare(password, user.password)) throw new ErrClass('email or password is wrong!', 400);

      const refreshToken = createRefreshToken({ userId: user.userId });
      const session = {
        sessionId: nanoid(12),
        userId: user.userId,
        token: refreshToken,
        device: useragent.os,
        browser: useragent.browser
      }
      await Session.create(session);

      return refreshToken;
    } catch(err) {
      throw err;
    }
  }

  static async refresh(token) {
    try {
      const payload = await promisify(jwt.verify)(token, process.env.REFRESH_TOKEN_SECRET);
      const user = await User.findOne({ userId: payload.userId });
      if (!user) throw new ErrClass('user deleted!', 401);
      if (await user.isPasswordChanged(payload.iat)) {
        throw new ErrClass('user recently changed password!', 401);
      }
      const hashed = await hashToken(token);
      const isValid = await Session.findOne({ token: hashed });
      if (!isValid) throw new ErrClass('invalid or expired session!', 403);

      const accessToken = createAccessToken({ userId: user.userId });

      return accessToken;
    } catch(err) {
      throw err;
    }
  }

  static async logout(refreshToken) {
    try {
      const hashed = await hashToken(refreshToken);
      await Session.findOneAndDelete({ token: hashed });
      return 'you successfully logged out!';
    } catch(err) {
      throw err;
    }
  }

  static async logoutAll(user, refreshToken) {
    try {
      const hashed = await hashToken(refreshToken);
      await Session.deleteMany({ userId: user.userId,  token: { $ne: hashed } });
      return 'all other sessions deleted successfully!';
    } catch(err) {
      throw err;
    }
  }

  static async getAllSessions(user, refreshToken) {
    try {
      const hashed = await hashToken(refreshToken);
      const sessions = await Session.find({ userId: user.userId });
      const currentSession = await Session.findOne({ token: hashed });
      const data = {
        sessions,
        currentSession
      }
      return data;
    } catch(err) {
      throw err;
    }
  }

  static async forgotPassword(email) {
    try {
      const user = await User.findOne({ email });
      if (!user) throw new ErrClass('user not found!', 404);

      const token = createResetToken({ userId: user.userId });

      const emailHandler = new EmailHandler();
      const subject = `your password-reset link <express-market> will expire in 10m`;
      const message = `hi dear!\nif you requested to reset your password in express-market, submit a PATCH request at:\n\n${process.env.URL}/api/v1/auth/reset-password?token=${token}\n\nif you didn't requested this at express-market please ignore this email!`
      
      await emailHandler.sendEmail(user.email, subject, message);
      return 'password-reset link sent to your email!';

    } catch(err) {
      throw err;
    }
  }

  static async resetPassword(token, password, passwordConfirm) {
    try {
      const payload = await promisify(jwt.verify)(token, process.env.RESET_TOKEN_SECRET);

      const user = await User.findOne({ userId: payload.userId });
      if (!user) throw new ErrClass('user not found!', 404);

      user.password = password;
      user.passwordConfirm = passwordConfirm;
      await user.save({ validateBeforeSave: true });

      return 'password successfully updated!';
    } catch(err) {
      throw err;
    }
  }

  static async changePassword(userId, currentPassword, password, passwordConfirm) {
    try {
      const user = await User.findOne({ userId: userId });
      if (!user) throw new ErrClass('user not found!', 404);

      if (!await bcrypt.compare(currentPassword, user.password)) {
        throw new ErrClass('wrong current password!', 400);
      }
      user.password = password;
      user.passwordConfirm = passwordConfirm;
      await user.save({ validateBeforeSave: true });

      return 'password successfully changed!';
    } catch(err) {
      throw err;
    }
  }
};

export default AuthService;