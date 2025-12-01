import ErrClass from "../utils/ErrClass.js";
import catchFunc from "../utils/catchFunc.js";
import UserService from '../services/users.service.js';
import { upload } from "../middlewares/upload.middleware.js";
import multer from "multer";


// user
export const getMe = catchFunc(async (req, res, next) => {
  const user = await UserService.getOneUser(req.user.userId);

  res.status(200).json({
    status: 'success',
    data: {
      user
    }
  });
});

export const updateMe = catchFunc(async (req, res, next) => {
  if (!req.body.firstname && !req.body.lastname && !req.body.username) {
    return next(new ErrClass('please provide atleast one thing to update!', 400));
  }
  const updated = await UserService.updateMe(req.body, req.user);

  res.status(200).json({
    status: 'success',
    data: {
      user: updated
    }
  });
});

export const deleteMe = catchFunc(async (req, res, next) => {
  const message = await UserService.deleteMe(req.user);

  res.clearCookie('refreshToken');
  res.clearCookie('accessToken');

  res.status(200).json({
    status: 'success',
    message
  });
});

export const updateEmail = catchFunc(async (req, res, next) => {
  if (!req.body.email) return next(new ErrClass('please provide your new email!', 400));

  const message = await UserService.updateEmail(req.body.email, req.user);

  res.status(200).json({
    status: 'success',
    message
  });
});

export const verifyEmail = catchFunc(async (req, res, next) => {
  if (!req.query.token) return next(new ErrClass('please provide your token in query!', 400));

  const updated = await UserService.verifyEmail(req.query.token, req.user);

  res.status(200).json({
    status: 'success',
    data: {
      user: updated
    }
  });
});

// admin
export const getAllUsers = catchFunc(async (req, res, next) => {
  const users = await UserService.getAllUsers();

  res.status(200).json({
    status: 'success',
    data: {
      users
    }
  });
});

export const getOneUser = catchFunc(async (req, res, next) => {
  const user = await UserService.getOneUser(req.params.id);

  res.status(200).json({
    status: 'success',
    data: {
      user
    }
  });
});

export const updateUser = catchFunc(async (req, res, next) => {
  const user = await UserService.updateUser(req.params.id, req.body);

  res.status(200).json({
    status: 'success',
    data: {
      updatedUser: user
    }
  });
});

export const deleteUser = catchFunc(async (req, res, next) => {
  await UserService.deleteUser(req.params.id);

  res.status(204).json({
    status: 'success',
    data: null
  });
});

export const uploadAvatar = catchFunc(async (req, res, next) => {
  upload.single('avatar')(req, res, async (err) => {
    if (err && err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE')
        return next(new ErrClass(`file size limit reached! under 5mb`, 400));
      else if (err.code === 'LIMIT_UNEXPECTED_FILE')
        return next(new ErrClass(`wrong field name! please enter 'avatar' !`, 400));
      else
        return next(err);
    }
    if (!req.file) {
      return next(new ErrClass(req.errorMessage, 400));
    }
    const user = await UserService.uploadAvatar(req.user.userId, req.file.filename);

    res.status(200).json({
      status: 'success',
      data: {
        user
      }
    });
  });
});

export const deleteAvatar = catchFunc(async (req, res, next) => {
  const user = await UserService.deleteAvatar(req.user.userId);

  res.status(200).json({
    status: 'success',
    data: {
      user
    }
  });
});