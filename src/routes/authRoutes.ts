import { Router } from "express";
import { register, login } from "../controllers/authController";
import { wrap } from "../middleware/errorHandler";

const router = Router();
router.post("/register", wrap(register));
router.post("/login", wrap(login));

export default router;
