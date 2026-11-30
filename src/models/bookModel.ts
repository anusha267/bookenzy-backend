import sql from '../config/database';

export interface Book {
  book_id: string;
  title: string;
  author: string;
  genre: string | null;
  cover_image: string;
  description: string;
  average_rating: number;
  ratings_count: number;
  published_date: string | null;
  created_at: Date;
  updated_at: Date;
}

export type NewBook = Pick<Book, 'title' | 'author' | 'genre' | 'cover_image' | 'description' | 'published_date'>;

export const createBook = async (b: NewBook): Promise<Book> => {
  const result = await sql`INSERT INTO books (title, author, genre, cover_image, description, published_date)
                           VALUES (${b.title}, ${b.author}, ${b.genre}, ${b.cover_image}, ${b.description}, ${b.published_date})
                           RETURNING *`;
  return result[0] as Book;
};

export const listBooks = async (limit = 100): Promise<Book[]> =>
  (await sql`SELECT * FROM books ORDER BY created_at DESC LIMIT ${limit}`) as Book[];
