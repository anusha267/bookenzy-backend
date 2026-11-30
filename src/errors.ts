/** Errors the API turns into a specific HTTP response. Anything else becomes a 500. */
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
export class ConflictError extends HttpError {
  constructor(message: string) {
    super(409, message);
  }
}
