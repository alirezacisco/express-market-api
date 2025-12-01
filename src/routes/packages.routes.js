import { Router } from "express";

const router = Router();

import { auth, restrict } from './../middlewares/auth.middleware.js';

import { getPackages, getOnePackage, createPackage, updatePackage, deletePackage, buyPackage } from "../controllers/packages.controller.js";

// routes
router.use(auth);

router.get('/', getPackages);
router.get('/:id', getOnePackage);
router.post('/:id/buy', buyPackage);

// admin
router.use(restrict('admin'));

router.post('/', createPackage);
router.route('/:id')
  .patch(updatePackage)
  .delete(deletePackage)


// export
export default router;