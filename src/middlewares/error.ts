import type { NextFunction, Request, Response } from "express";
import { Prisma } from "../generated/prisma/client";
import { ZodError } from "zod";
import { HttpError } from "../utils/httpError";

export function notFound(req: Request, res: Response) {
  res.status(404).json({ message: "Endpoint tidak ditemukan" });
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    res.status(400).json({
      message: "Data yang dikirim tidak valid",
      errors: err.issues.map((issue) => ({
        field: issue.path.map(String).join(".") || "(root)",
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      const target = (err.meta?.target as string[])?.join(", ") ?? "field";
      res.status(409).json({ message: `Nilai ${target} sudah digunakan` });
      return;
    }
    if (err.code === "P2025") {
      res.status(404).json({ message: "Data tidak ditemukan" });
      return;
    }
  }

  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
    return;
  }

  console.error(err);
  res.status(500).json({ message: "Terjadi kesalahan pada server" });
}
