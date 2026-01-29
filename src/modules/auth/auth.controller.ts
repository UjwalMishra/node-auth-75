import { Request, Response, NextFunction } from "express";
import * as authService from "./auth.service";
import { AuthUser } from "../users/user.types";
import { AppError } from "../../utils/appError";
import * as authValidation from "./auth.validation";

interface AuthRequest extends Request {
    user?: AuthUser;
}

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const signup = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validated = await authValidation.signupSchema.parseAsync({ body: req.body });
        const { accessToken, refreshToken, user } = await authService.signup(validated.body);

        res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS);

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: { user, accessToken },
        });
    } catch (error) {
        next(error);
    }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validated = await authValidation.loginSchema.parseAsync({ body: req.body });
        const { accessToken, refreshToken, user } = await authService.login(validated.body);

        res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS);

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: { user, accessToken },
        });
    } catch (error) {
        next(error);
    }
};

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        if (!refreshToken) {
            throw new AppError("Refresh token is required in cookies", 401);
        }

        const { accessToken, refreshToken: newRefreshToken } = await authService.refresh(refreshToken);

        res.cookie("refreshToken", newRefreshToken, COOKIE_OPTIONS);

        res.status(200).json({
            success: true,
            message: "Token refreshed successfully",
            data: { accessToken },
        });
    } catch (error) {
        next(error);
    }
};

export const me = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const user = await authService.getMe(req.user!.id);
        res.status(200).json({
            success: true,
            data: { user },
        });
    } catch (error) {
        next(error);
    }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
        res.clearCookie("refreshToken", COOKIE_OPTIONS);
        res.status(200).json({
            success: true,
            message: "Logged out successfully",
        });
    } catch (error) {
        next(error);
    }
};

export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validated = await authValidation.forgotPasswordSchema.parseAsync({ body: req.body });
        await authService.forgotPassword(validated.body.email);
        res.status(200).json({
            success: true,
            message: "Password reset link sent to your email",
        });
    } catch (error) {
        next(error);
    }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validated = await authValidation.resetPasswordSchema.parseAsync({
            params: req.params,
            body: req.body,
        });
        await authService.resetPassword(validated.params.token, validated.body.password);
        res.status(200).json({
            success: true,
            message: "Password has been reset successfully",
        });
    } catch (error) {
        next(error);
    }
};

export const updatePassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const validated = await authValidation.updatePasswordSchema.parseAsync({ body: req.body });
        await authService.updatePassword(req.user!.id, validated.body);
        res.status(200).json({
            success: true,
            message: "Password updated successfully",
        });
    } catch (error) {
        next(error);
    }
};

export const googleLogin = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validated = await authValidation.googleLoginSchema.parseAsync({ body: req.body });
        const { accessToken, refreshToken, user } = await authService.googleLogin(validated.body.idToken);

        res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS);

        res.status(200).json({
            success: true,
            message: "Google login successful",
            data: { user, accessToken },
        });
    } catch (error) {
        next(error);
    }
};
