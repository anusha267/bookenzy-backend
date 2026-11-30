import { Request, Response } from 'express';
import { createReadLog } from '../models/logModel';
import { currentUserId } from '../middleware/authMiddleware';
import { parseNewReadLog } from '../validation';

// The log always belongs to the signed-in user; a userId in the body is ignored.
export const addReadLog = async (req: Request, res: Response) => {
  const { bookId, startedReadingAt } = parseNewReadLog(req.body);
  const log = await createReadLog({ user_id: currentUserId(req), book_id: bookId, started_reading_at: startedReadingAt });
  res.status(201).json({ message: 'Log created successfully', logId: log.log_id });
};
