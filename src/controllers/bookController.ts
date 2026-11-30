import { Request, Response } from 'express';
import { createBook, listBooks } from '../models/bookModel';
import { parseNewBook } from '../validation';

export const addBook = async (req: Request, res: Response) => {
  const book = await createBook(parseNewBook(req.body));
  res.status(201).json({ message: 'Book created successfully', bookId: book.book_id });
};

export const getBooks = async (_req: Request, res: Response) => {
  res.json({ items: await listBooks() });
};
