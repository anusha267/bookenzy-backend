import { Router } from 'express';
import { addReadLog } from '../controllers/logController';
import { wrap } from '../middleware/errorHandler';

const router = Router();
router.post('/', wrap(addReadLog));

export default router;
