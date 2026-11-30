import sql from "../config/database";
import { ConflictError } from "../errors";

export interface User {
  user_id: string; // UUID or String based on your database design
  username: string;
  email: string;
  password_hash: string;
  profile_picture: string;
  created_at: Date;
  updated_at: Date;
}

// Create a new user
export const createUser = async (
  userData: Omit<User, "user_id" | "created_at" | "updated_at">
): Promise<User> => {
  const { username, email, password_hash, profile_picture } = userData;

  // Check if the email already exists
  const existingUserResult: Record<string, any>[] =
    await sql`SELECT COUNT(*) AS count FROM users WHERE lower(email) = lower(${email})`;
  if (existingUserResult[0].count > 0) {
    throw new ConflictError("Email already in use");
  }

  // Use the sql instance to run the insert query
  let result: Record<string, any>[];
  try {
    result = await sql`INSERT INTO users (username, email, password_hash, profile_picture)
                                                 VALUES (${username}, ${email}, ${password_hash}, ${profile_picture})
                                                 RETURNING *`;
  } catch (e: any) {
    // 23505 = unique_violation (also covers a race between the check above and the insert)
    if (e?.code === "23505" || /duplicate key/i.test(e?.message || "")) {
      throw new ConflictError(/email/i.test(`${e?.constraint || ""} ${e?.detail || ""}`) ? "Email already in use" : "Username already in use");
    }
    throw e;
  }

  // Ensure the result is not empty and map it to the User type
  if (result.length > 0) {
    const createdUser: User = {
      user_id: result[0].user_id,
      username: result[0].username,
      email: result[0].email,
      password_hash: result[0].password_hash,
      profile_picture: result[0].profile_picture,
      created_at: result[0].created_at, // Convert to Date if needed
      updated_at: result[0].updated_at, // Convert to Date if needed
    };
    return createdUser; // Return the user with all properties
  }

  throw new Error("User creation failed"); // Handle the error appropriately
};

export const getUserByUsernameOrEmail = async (
  usernameOrEmail: string
): Promise<User | null> => {
  // Fetch the user by username
  const users = (await sql`SELECT * FROM users WHERE username = ${usernameOrEmail} OR lower(email) = lower(${usernameOrEmail})`) as User[];
  return users.length > 0 ? users[0] : null;
};
// Add other user-related database functions...
