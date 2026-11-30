import bcrypt from "bcrypt";
import { createUser, getUserByUsernameOrEmail, User } from "../models/userModel";
import { HttpError } from "../errors";
import { signToken } from "../utils/jwt";

const BCRYPT_ROUNDS = 10;
// Compared against when the user does not exist, so unknown users cost the same time as wrong passwords.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", BCRYPT_ROUNDS);

export const registerUser = async (email: string, password: string, username: string): Promise<User> => {
  const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  return createUser({ username, email, password_hash, profile_picture: "" });
};

export const loginUser = async (usernameOrEmail: string, password: string) => {
  const user = await getUserByUsernameOrEmail(usernameOrEmail);
  const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, "Invalid username or password");
  return { token: signToken({ user_id: user.user_id, username: user.username }), userId: user.user_id };
};
