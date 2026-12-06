import { z } from 'zod';

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().url().default('http://localhost:8080/api/v1'),
  VITE_WS_BASE_URL: z.string().url().default('http://localhost:8080/ws'),
  VITE_APP_NAME: z.string().min(1).default('ShowTime'),
  VITE_DEFAULT_CITY: z.string().min(1).default('Mumbai'),
  VITE_PAYMENT_PUBLIC_KEY: z.string().optional(),
  VITE_GOOGLE_CLIENT_ID: z.string().optional(),
});

const parsed = envSchema.safeParse({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL || undefined,
  VITE_WS_BASE_URL: import.meta.env.VITE_WS_BASE_URL || undefined,
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME || undefined,
  VITE_DEFAULT_CITY: import.meta.env.VITE_DEFAULT_CITY || undefined,
  VITE_PAYMENT_PUBLIC_KEY: import.meta.env.VITE_PAYMENT_PUBLIC_KEY || undefined,
  VITE_GOOGLE_CLIENT_ID: import.meta.env.VITE_GOOGLE_CLIENT_ID || undefined,
});

if (!parsed.success) {
  throw new Error(`Invalid public frontend environment configuration: ${parsed.error.message}`);
}

export const env = parsed.data;
