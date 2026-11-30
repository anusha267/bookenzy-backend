import jwt from "jsonwebtoken";

export interface TokenUser {
  user_id: string;
  username: string;
}
// Kept as { user_details } so tokens stay compatible with what the code has always read.
export interface TokenPayload {
  user_details: TokenUser;
}

// Read lazily so dotenv has loaded; never fall back to a default secret.
const secret = (): string => {
  const s = process.env.BOOKENZY_JWT_SECRET;
  if (!s) throw new Error("BOOKENZY_JWT_SECRET must be set");
  return s;
};

/** The token carries only the id and username, not the whole user record. */
export const signToken = (user: TokenUser): string =>
  jwt.sign({ user_details: { user_id: user.user_id, username: user.username } }, secret(), { expiresIn: "1h", algorithm: "HS256" });

export const verifyToken = (token: string): TokenPayload => {
  const p = jwt.verify(token, secret(), { algorithms: ["HS256"] }) as Partial<TokenPayload>;
  if (!p.user_details || typeof p.user_details.user_id !== "string") throw new Error("Malformed token");
  return p as TokenPayload;
};
