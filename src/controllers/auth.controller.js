import catchFunc from "../utils/catchFunc.js";
import ErrClass from "../utils/ErrClass.js";
import AuthService from "../services/auth.service.js";

export const signup = catchFunc(async (req, res, next) => {
  if (!req.body.email) return next(new ErrClass('please provide your email!', 400));

  const message = await AuthService.signup(req.body.email);

  res.status(200).json({
    status: 'success',
    message
  });
});

export const verify = catchFunc(async (req, res, next) => {
  if (!req.body.firstname || !req.body.lastname || !req.body.password || !req.body.username || !req.body.passwordConfirm || !req.query.token) {
    return next(new ErrClass('please provide your token, firstname, lastname, username, password and confirm your password in passwordConfirm field!', 400));
  }
  const data = await AuthService.verify(req.query.token, req.body.firstname, req.body.lastname, req.body.username, req.body.password, req.body.passwordConfirm, req.useragent);
  
  res.cookie('refreshToken', data.refreshToken, {
    maxAge: 60 * 60 * 24 * 15 * 1000,
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    path: '/'
  });
  res.cookie('accessToken', data.accessToken, {
    maxAge: 60 * 30 * 1000,
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    path: '/'
  });
  res.status(201).json({
    status: 'success',
    data: {
      user: data.newUser
    }
  });
});

export const login = catchFunc(async (req, res, next) => {
  if (!req.body.email || !req.body.password) {
    return next(new ErrClass('please provide your email & password!', 400));
  }
  const token = await AuthService.login(req.body.email, req.body.password, req.useragent);

  res.cookie('refreshToken', token, {
    maxAge: 60 * 60 * 24 * 15 * 1000,
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    path: '/'
  });
  res.status(200).json({
    status: 'success',
    message: 'login successful!',
  });
});

export const refresh = catchFunc(async (req, res, next) => {
  if (!req.cookies.refreshToken) return next(new ErrClass("you're not logged in! please login", 400));

  const accessToken = await AuthService.refresh(req.cookies.refreshToken);

  res.cookie('accessToken', accessToken, {
    maxAge: 60 * 30 * 1000,
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    path: '/'
  });
  
  res.status(200).json({
    status: 'success',
    message: 'refresh successful!'
  });
});

export const logout = catchFunc(async (req, res, next) => {
  if (!req.cookies.refreshToken) return next(new ErrClass("you're not logged in! please login", 400));
  const refreshToken = req.cookies.refreshToken;
  const message = await AuthService.logout(refreshToken);
  res.clearCookie('refreshToken');
  res.clearCookie('accessToken');

  res.status(200).json({
    status: 'success',
    message
  });
});

export const logoutAll = catchFunc(async (req, res, next) => {
  if (!req.cookies.refreshToken) return next(new ErrClass("you're not logged in! please login", 400));
  const refreshToken = req.cookies.refreshToken;
  const message = await AuthService.logoutAll(req.user, refreshToken);

  res.status(200).json({
    status: 'success',
    message
  });
});

export const getAllSessions = catchFunc(async (req, res, next) => {
  if (!req.cookies.refreshToken) return next(new ErrClass("you're not logged in! please login", 400));
  const refreshToken = req.cookies.refreshToken;
  const data = await AuthService.getAllSessions(req.user, refreshToken);

  res.status(200).json({
    status: 'success',
    data: {
      sessions: data.sessions,
      currentSession: data.currentSession
    }
  });
});

export const forgotPassword = catchFunc(async (req, res, next) => {
  if (!req.body.email) return next(new ErrClass('please provide your email!', 400));

  const message = await AuthService.forgotPassword(req.body.email);

  res.status(200).json({
    status: 'success',
    message
  });
});

export const resetPassword = catchFunc(async (req, res, next) => {
  if (!req.query.token || !req.body.password || !req.body.passwordConfirm) {
    return next(new ErrClass('please provide your new password & confirm it in passwordConfirm field!', 400));
  }
  const message = await AuthService.resetPassword(req.query.token, req.body.password, req.body.passwordConfirm);

  res.status(200).json({
    status: 'success',
    message
  });
});

export const changePassword = catchFunc(async (req, res, next) => {
  if (!req.body.currentPassword || !req.body.password || !req.body.passwordConfirm) {
    return next(new ErrClass('please provide your current password, new password & confirm it in passwordConfirm field!', 400));
  }

  const message = await AuthService.changePassword(req.user.userId, req.body.currentPassword, req.body.password, req.body.passwordConfirm);

  res.status(200).json({
    status: 'success',
    message
  });
});