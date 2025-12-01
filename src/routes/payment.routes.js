import { Router } from "express";

const router = Router();

import { payment, success, failed } from "../controllers/payment.controller.js";

// routes

router.get('/:currency/:amount', payment);

router.get('/success', success);

router.get('failed', failed);


// export
export default router;