import { Router } from "express";
import { authenticateJWT } from "../middleware/authMiddleware";
import { wrap } from "../middleware/errorHandler";
import { createShelfItem, getShelf, patchShelfItem, removeShelfItem } from "../controllers/shelfController";

const router = Router();
router.use(authenticateJWT);
router.get("/", wrap(getShelf));
router.post("/", wrap(createShelfItem));
router.patch("/:id", wrap(patchShelfItem));
router.delete("/:id", wrap(removeShelfItem));

export default router;
