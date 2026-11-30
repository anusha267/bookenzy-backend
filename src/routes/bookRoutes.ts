import { Router } from 'express';
import { addBook, getBooks } from '../controllers/bookController';
import { wrap } from '../middleware/errorHandler';

const router = Router();
router.post('/', wrap(addBook));
router.get('/', wrap(getBooks));

export default router;
