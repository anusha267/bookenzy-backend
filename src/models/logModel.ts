import sql from '../config/database';
import { HttpError } from '../errors';

export interface ReadLog {
  log_id: string;
  user_id: string;
  book_id: string;
  started_reading_at: Date;
  finished_reading_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export const createReadLog = async (l: { user_id: string; book_id: string; started_reading_at: Date }): Promise<ReadLog> => {
  try {
    const result = await sql`INSERT INTO read_logs (user_id, book_id, started_reading_at)
                             VALUES (${l.user_id}, ${l.book_id}, ${l.started_reading_at})
                             RETURNING *`;
    return result[0] as ReadLog;
  } catch (e: any) {
    if (e?.code === '23503' || /foreign key/i.test(e?.message || '')) throw new HttpError(404, 'Book not found'); // foreign_key_violation
    throw e;
  }
};
