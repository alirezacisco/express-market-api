import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import ErrClass from './utils/ErrClass.js';
import morgan from 'morgan';
import * as useragent from 'express-useragent';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import hpp from 'hpp';
import ExpressMongoSanitize from 'express-mongo-sanitize';
import swaggerUi from 'swagger-ui-express';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const swaggerFile = JSON.parse(fs.readFileSync('./swagger-docs/swagger-autogen-docs.json'));


const app = express();

// app settings
app.set('query parser', 'extended');

// middlewares

// mongoDB injection
app.use(ExpressMongoSanitize());

// hpp attacks
app.use(hpp());

// cookie parser
app.use(cookieParser());

// express rate limit
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300
});

app.use(limiter);

// helmet
app.use(helmet());

// body parser
app.use(express.json({ limit: '5kb' }));

// useragent
app.use(useragent.express());

// logger
app.use(morgan('dev'));


// serving static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// api docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerFile));

// route mounting
import productsRouter from './routes/products.routes.js';
app.use('/api/v1/products', productsRouter);

import usersRouter from './routes/users.routes.js'
app.use('/api/v1/users', usersRouter);

import authRouter from './routes/auth.routes.js';
app.use('/api/v1/auth', authRouter);

import cartRouter from './routes/cart.routes.js';
app.use('/api/v1/cart', cartRouter);

import orderRouter from './routes/orders.routes.js';
app.use('/api/v1/orders', orderRouter);

import packageRouter from './routes/packages.routes.js';
app.use('/api/v1/packages', packageRouter);

import paymentRouter from './routes/payment.routes.js';
app.use('/api/v1/payment', paymentRouter);


// handeling unhandled routes
app.use((req, res, next) => {
  return next(new ErrClass('this route does not exists!', 404));
});

// error handeling
import errorHandler from './controllers/error.controller.js';
import { mongo } from 'mongoose';
app.use(errorHandler);

// export

export default app;