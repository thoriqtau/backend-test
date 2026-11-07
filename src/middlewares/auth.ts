import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export default function auth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";

  if (!token) {
    res.status(401).json({ message: "Token tidak ditemukan, silakan login terlebih dahulu" });
    return;
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
    req.user = { id: Number(payload.sub) };
    next();
  } catch {
    res.status(401).json({ message: "Token tidak valid atau sudah kedaluwarsa" });
  }
}
