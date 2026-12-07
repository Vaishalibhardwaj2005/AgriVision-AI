import { z } from 'zod';

const email = z.string().trim().toLowerCase().email('Enter a valid email address').max(120);

// bcrypt only uses the first 72 bytes, so cap the length there.
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9\s-]{7,15}$/, 'Enter a valid phone number');

const language = z.string().trim().min(2).max(20);

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email,
  password,
  phone: phone.optional(),
  preferredLanguage: language.optional(),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required').max(72),
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    phone: phone.optional(),
    preferredLanguage: language.optional(),
    currentPassword: z.string().max(72).optional(),
    newPassword: password.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Provide at least one field to update' })
  .refine((data) => !data.newPassword || data.currentPassword, {
    message: 'currentPassword is required to set a new password',
    path: ['currentPassword'],
  });
