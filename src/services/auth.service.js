import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";
import { signToken } from "../utils/jwt.js";

export const registerUser = async ({ name, email, password, role }) => {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new Error("Email already in use");

    const validRoles = ["ORGANIZER", "CUSTOMER"];
    const userRole = validRoles.includes(role) ? role : "CUSTOMER";

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: {name, email, password: hashed, role: userRole},
        select: { id: true, name: true, email: true, role: true },
    });

    return user;
};

export const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error("INVALID_CREDENTIALS");

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error("INVALID_CREDENTIALS");

  const token = await signToken({ id: user.id, role: user.role });

  return { token, role: user.role };
};