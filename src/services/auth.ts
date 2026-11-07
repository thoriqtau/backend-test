import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/database";
import { env } from "../config/env";
import { HttpError } from "../utils/httpError";
import type { LoginInput, RegisterInput } from "../schemas/auth";

export async function register(data: RegisterInput) {
  return prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: await bcrypt.hash(data.password, 10),
    },
    select: { id: true, name: true, email: true, createdAt: true },
  });
}

export async function login(data: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user || !(await bcrypt.compare(data.password, user.password))) {
    throw new HttpError(401, "Email atau password salah");
  }

  const token = jwt.sign({ sub: user.id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  return {
    token,
    user: { id: user.id, name: user.name, email: user.email },
  };
}
