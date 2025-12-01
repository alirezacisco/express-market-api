import express from "express";

const router = express.Router();

import 
{ getMe, 
  updateMe, 
  deleteMe,
  updateEmail,
  verifyEmail,
  uploadAvatar,
  deleteAvatar } from '../controllers/users.controller.js';

// routes

router.route('/')
  .get(getMe)
  .patch(updateMe)
  .delete(deleteMe);

router.route('/avatar')
  .patch(uploadAvatar)
  .delete(deleteAvatar);
  
router.patch('/email', updateEmail);
router.patch('/verify-email', verifyEmail);

// export
export default router;