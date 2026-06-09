import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2),
  login: z.string().min(3),
  password: z.string().min(3),
  email: z.string().email(),
  phone: z.string().min(5),
});

export const loginSchema = z.object({
  login: z.string(),
  password: z.string(),
});
