import { Request, Response } from "express";
import * as authService from "../services/authService";
import { parseLogin, parseRegister } from "../validation";

export const register = async (req: Request, res: Response) => {
  const { username, email, password } = parseRegister(req.body);
  const user = await authService.registerUser(email, password, username);
  res.status(201).json({ message: "User registered successfully", userId: user.user_id });
};

export const login = async (req: Request, res: Response) => {
  const { identifier, password } = parseLogin(req.body);
  const { token, userId } = await authService.loginUser(identifier, password);
  res.status(200).json({ token, userId });
};
