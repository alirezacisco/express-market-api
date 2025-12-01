import ErrClass from './../utils/ErrClass.js';
import catchFunc from '../utils/catchFunc.js';
import jwt from 'jsonwebtoken';
import { promisify } from 'util';
import User from '../models/users.model.js';
import Session from '../models/session.model.js';
import hashToken from '../utils/hashToken.js';


export const auth = catchFunc(async (req, res, next) => {
  // check token
  if (!req.cookies.accessToken || !req.cookies.refreshToken) 
    return next(new ErrClass("You're not logged in! please log in first", 401));

  const accessToken = req.cookies.accessToken;
  // verify token
  const payload = await promisify(jwt.verify)(accessToken, process.env.ACCESS_TOKEN_SECRET);
  // check user
  const user = await User.findOne({ userId: payload.userId });
  if (!user) return next(new ErrClass('user deleted!', 404));
  // check if password changed
  if (await user.isPasswordChanged(payload.iat)) {
    return next(new ErrClass('user recently changed password please login  again!', 401));
  }
  // check refresh token
  const refreshToken = req.cookies.refreshToken;
  const payload2 = await promisify(jwt.verify)(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  const hashed = await hashToken(refreshToken);
  const session = await Session.findOne({ token: hashed });
  if (!session) {
    res.clearCookie('refreshToken');
    res.clearCookie('accessToken');
    return next(new ErrClass('invalid or expired session!', 401));
  }

  session.browser = req.useragent.browser;
  session.device = req.useragent.os;
  session.lastOnline = Date.now();
  await session.save();
  
  req.user = user;
  next();
});

export const restrict = (...roles) => {
  return catchFunc(async (req, res, next) => {
  if (roles.includes(req.user.role)) return next();
  
  return next(new ErrClass('access denied!', 403));
  });
}