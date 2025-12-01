import express from "express";

const router = express.Router();

import 
{ signup, 
  login, 
  verify, 
  refresh, 
  logout, 
  logoutAll, 
  getAllSessions,
  forgotPassword,
  resetPassword,
  changePassword } from "../controllers/auth.controller.js";

import { auth } from '../middlewares/auth.middleware.js';

// open routes
router.post('/signup', signup);
router.post('/verify', verify);
router.post('/login', login);
router.post('/refresh', refresh);

// forgot password
router.post('/forgot-password', forgotPassword);
router.patch('/reset-password', resetPassword);


// auth needed routes
router.use(auth);

// logout
router.delete('/logout', logout);
router.delete('/logout/all', logoutAll);

// sessions
router.get('/sessions', getAllSessions);

// change password
router.patch('/change-password', changePassword);

// EXPORT
export default router;