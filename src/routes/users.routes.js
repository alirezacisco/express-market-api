import express from "express";

const router = express.Router();

import 
{ getAllUsers, 
  getOneUser, 
  updateUser, 
  deleteUser} from '../controllers/users.controller.js';

import { auth, restrict } from './../middlewares/auth.middleware.js';

import profileRouter from './profile.routes.js';

router.use(auth);

// me routes

router.use('/profile', profileRouter);

// user routes

// admin routes
router.use(restrict('admin'))
router.get('/', getAllUsers);

router.route('/:id')
  .get(getOneUser)
  .patch(updateUser)
  .delete(deleteUser)


// EXPORT
export default router;