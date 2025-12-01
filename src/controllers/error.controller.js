import ErrClass from './../utils/ErrClass.js';
import mongoose from 'mongoose';


const jwtHandlerError = err => {
  return new ErrClass('Invalid token!', 401)
}

const jwtHandleExpiredError = err => {
  return new ErrClass('Your token has expired!', 401)
}

const castErrorDB = (err) => {
  if (err.path === '_id') {
    return new ErrClass('Not found!', 404);
  }
  const message = `Invalid Value, ${err.path}: ${err.value}`;
  return new ErrClass(message, 400);
}
const duplicateErrorDB = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const message = `value of this: ${field} field already used!. Please use another value!`;
  return new ErrClass(message, 400);
}
const validationErrorDB = (err) => {
  const errors = Object.values(err.errors).map(el => el.message);

  const message = `Invalid input data. ${errors.join('. ')}`;
  return new ErrClass(message, 400);
}

const handleBodyError = (err) => {
  console.log(err)
  return new ErrClass("Please Provide Request's body!", 400);
}

const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    err: err
  });
}

const sendErrorProd = (err, res) => {
  if (!err.isOperational) {
    return res.status(500).json({
      status: 'error',
      message: 'oops something went wrong... try again!'
    });
  }
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message
  });
}

const errorHandler = (err, req, res, next) => {
  err.status = err.status || 'error';
  err.statusCode = err.statusCode || 500;

  if (process.env.NODE_ENV === 'development') {
    console.log(err);
    sendErrorDev(err, res);
  } else if (process.env.NODE_ENV === 'production') {
    let error = {...err};

    if (err.message) if (err.message.startsWith('Cannot read properties of undefined')) error = handleBodyError(err);
    if (err instanceof mongoose.Error.CastError) error = castErrorDB(error);
    if (err.code === 11000) error = duplicateErrorDB(error);
    if (err.name === 'ValidationError') error = validationErrorDB(error);
    if (error.name === 'JsonWebTokenError') error = jwtHandlerError(error);
    if (error.name === 'TokenExpiredError') error = jwtHandleExpiredError(error);

    sendErrorProd(error, res);
  }
}

export default errorHandler;