import { HttpError } from "./errors";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME = /^[A-Za-z0-9_.-]{3,30}$/;

const str = (v: unknown): v is string => typeof v === "string";

export function parseRegister(body: any): { username: string; email: string; password: string } {
  const { username, email, password } = body || {};
  if (!str(username) || !USERNAME.test(username.trim())) {
    throw new HttpError(400, "Username must be 3 to 30 characters: letters, numbers, dot, dash or underscore");
  }
  if (!str(email) || email.length > 254 || !EMAIL.test(email.trim())) throw new HttpError(400, "A valid email is required");
  // bcrypt only uses the first 72 bytes, so longer passwords would be silently truncated.
  if (!str(password) || password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new HttpError(400, "Password must be 8 to 72 characters");
  }
  return { username: username.trim(), email: email.trim().toLowerCase(), password };
}

export function parseLogin(body: any): { identifier: string; password: string } {
  const { username, email, password } = body || {};
  const identifier = str(username) && username.trim() ? username.trim() : str(email) ? email.trim() : "";
  if (!identifier || !str(password) || !password) throw new HttpError(400, "Username (or email) and password are required");
  return { identifier, password };
}

export const SHELF_STATUSES = ["want", "reading", "finished"] as const;
export type ShelfStatus = (typeof SHELF_STATUSES)[number];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const optInt = (v: unknown) => (Number.isInteger(v) ? (v as number) : undefined);
const inStatuses = (v: unknown): v is ShelfStatus => (SHELF_STATUSES as readonly unknown[]).includes(v);
const validRating = (v: unknown) => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 5;

export const isUuid = (v: string) => UUID.test(v);

export function parseNewShelfItem(body: any) {
  const { title, author, status = "want", rating = 0 } = body || {};
  if (!str(title) || !title.trim() || !str(author) || !author.trim()) throw new HttpError(400, "title and author are required");
  if (!inStatuses(status) || !validRating(rating)) throw new HttpError(400, "invalid status or rating");
  return {
    title: title.trim().slice(0, 300),
    author: author.trim().slice(0, 300),
    status,
    rating: rating as number,
    coverId: optInt(body.coverId),
    pages: optInt(body.pages),
    year: optInt(body.year),
  };
}

export function parseShelfPatch(body: any) {
  const { status, rating, currentPage } = body || {};
  if (status !== undefined && !inStatuses(status)) throw new HttpError(400, "invalid status");
  if (rating !== undefined && !validRating(rating)) throw new HttpError(400, "invalid rating");
  if (currentPage !== undefined && (!Number.isInteger(currentPage) || currentPage < 0 || currentPage > 100000)) {
    throw new HttpError(400, "invalid currentPage");
  }
  return { status: status as ShelfStatus | undefined, rating: rating as number | undefined, currentPage: currentPage as number | undefined };
}

export function parseNewBook(body: any) {
  const { title, author, genre, coverImage, description, publishedDate } = body || {};
  if (!str(title) || !title.trim() || !str(author) || !author.trim()) throw new HttpError(400, "title and author are required");
  let published: string | null = null;
  if (publishedDate !== undefined && publishedDate !== null && publishedDate !== "") {
    if (!str(publishedDate) || Number.isNaN(Date.parse(publishedDate))) throw new HttpError(400, "invalid publishedDate");
    published = publishedDate;
  }
  return {
    title: title.trim().slice(0, 300),
    author: author.trim().slice(0, 300),
    genre: str(genre) ? genre.slice(0, 100) : null,
    cover_image: str(coverImage) ? coverImage.slice(0, 500) : "",
    description: str(description) ? description.slice(0, 5000) : "",
    published_date: published,
  };
}

export function parseNewReadLog(body: any) {
  const { bookId, startedReadingAt } = body || {};
  if (!str(bookId) || !isUuid(bookId)) throw new HttpError(400, "bookId must be a valid id");
  const started = startedReadingAt === undefined ? new Date() : new Date(startedReadingAt);
  if (Number.isNaN(started.getTime())) throw new HttpError(400, "invalid startedReadingAt");
  return { bookId, startedReadingAt: started };
}
