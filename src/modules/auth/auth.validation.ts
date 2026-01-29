import { z } from "zod";

export const signupSchema = z.object({
    body: z.object({
        name: z.string().trim().min(2, "Name must be at least 2 characters"),
        email: z.string().trim().email("Invalid email address"),
        password: z.string().trim().min(6, "Password must be at least 6 characters"),
        role: z.string().optional(),
    }),
});

export const loginSchema = z.object({
    body: z.object({
        email: z.string().trim().email("Invalid email address"),
        password: z.string().trim().min(1, "Password is required"),
    }),
});

export const forgotPasswordSchema = z.object({
    body: z.object({
        email: z.string().trim().email("Invalid email address"),
    }),
});

export const resetPasswordSchema = z.object({
    params: z.object({
        token: z.string().trim().min(1, "Token is required"),
    }),
    body: z.object({
        password: z.string().trim().min(6, "Password must be at least 6 characters"),
    }),
});

export const updatePasswordSchema = z.object({
    body: z.object({
        oldPassword: z.string().trim().min(1, "Old password is required"),
        newPassword: z.string().trim().min(6, "New password must be at least 6 characters"),
    }),
});

export const googleLoginSchema = z.object({
    body: z.object({
        idToken: z.string().trim().min(1, "ID Token is required"),
    }),
});
