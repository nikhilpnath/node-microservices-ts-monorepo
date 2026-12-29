import { AppError } from "shared";
import bcrypt from "bcryptjs";

import { createUser, findByEmail, findById } from "../repositories/user.repo";
import { RegisterInput, LoginInput } from "../schemas/auth.schema";
import { serializeUser } from "../utils/auth.utils";
import { signJwtToken } from "../utils/jwt";

export async function register(registerData: RegisterInput) {
  const userExists = await findByEmail(registerData.email);

  if (userExists) throw new AppError(409, "User already exists");

  const passwordHash = await bcrypt.hash(registerData.password, 10);

  const user = await createUser({
    name: registerData.name,
    email: registerData.email,
    password_hash: passwordHash,
    role: "USER",
  });

  return serializeUser(user);
}

export async function login(loginData: LoginInput) {
  const user = await findByEmail(loginData.email);

  if (!user) throw new AppError(401, "Invalid email or password");

  const validPass = await bcrypt.compare(
    loginData.password,
    user.password_hash,
  );

  if (!validPass) throw new AppError(401, "Invalid email or password");

  const signInToken = signJwtToken({ userId: user.id, role: user.role });

  return {
    token: signInToken,
    user: serializeUser(user),
  };
}

export async function getUser(userId: string) {
  
  const user = await findById(userId);

  if (!user) throw new AppError(404, "User not found");

  return serializeUser(user);
}
