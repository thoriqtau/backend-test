import type { Request, Response } from "express";
import * as authService from "../services/auth";
import type { LoginInput, RegisterInput } from "../schemas/auth";
import { getBody } from "../middlewares/validate";

export async function register(req: Request, res: Response) {
  const user = await authService.register(getBody<RegisterInput>(req));
  res.status(201).json({ message: "Registrasi berhasil", data: user });
}

export async function login(req: Request, res: Response) {
  const result = await authService.login(getBody<LoginInput>(req));
  res.json({ message: "Login berhasil", data: result });
}
