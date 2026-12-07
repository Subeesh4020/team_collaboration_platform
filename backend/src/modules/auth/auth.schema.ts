import { z } from 'zod';

export const registerSchema = z.object({
    body: z.object({
        email: z.string().trim().email().max(254),
        password: z.string().min(8).max(72),
        cPassword: z.string().min(8).max(72),
    }),
});

export const loginSchema = z.object({
    body: z.object({
        email: z.string().trim().email(),
        password: z.string().min(1).max(72),
        deviceId: z.string(),
    }),
});


export const forgotPasswordSchema = z.object({
    body: z.object({
        email: z.string().trim().email(),
    }),
});

export const resetPasswordSchema = z.object({
    body: z.object({
       token: z.string().min(32).max(128), 
       password: z.string().min(8).max(72)
    }),
});

export const verifyTokenSchema = z.object({
    body: z.object({
       token: z.string().min(32).max(128)
    }),
});
