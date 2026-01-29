import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import { User } from "../users/user.model";
import { LoginCredentials, RegisterCredentials } from "../../types/auth.types";
import { IUser } from "../users/user.types";
import { hashPassword, comparePassword } from "../../utils/hash";
import { signAccessToken, signRefreshToken, verifyRefreshToken, JwtPayload } from "../../utils/jwt";
import { AppError } from "../../utils/appError";
import { Role } from "../../constants/roles.constants";
import { sendEmail } from "../../utils/mailer";
import { forgotPasswordTemplate } from "../../templates/emails/forgotPassword.template";
import { env } from "../../config/env.config";

const formatUser = (user: IUser) => {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        hasPassword: !!user.password,
    };
};

const generateTokens = (user: IUser) => {
    const payload: JwtPayload = {
        userId: user._id.toString(),
        role: user.role,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken({ userId: user._id.toString() });

    return { accessToken, refreshToken };
};

export const signup = async (data: RegisterCredentials) => {
    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
        throw new AppError("Email already in use", 400);
    }

    const hashedPassword = await hashPassword(data.password);
    const user = await User.create({
        ...data,
        password: hashedPassword,
        role: env.DEFAULT_ROLE as Role || Role.USER,
    });

    const tokens = generateTokens(user);
    return {
        user: formatUser(user),
        ...tokens,
    };
};

export const login = async (data: LoginCredentials) => {
    const user = await User.findOne({ email: data.email });
    if (!user || !user.password || !(await comparePassword(data.password, user.password))) {
        throw new AppError("Invalid email or password", 401);
    }

    const tokens = generateTokens(user);
    return {
        user: formatUser(user),
        ...tokens,
    };
};

export const refresh = async (token: string) => {
    try {
        const decoded = verifyRefreshToken(token);
        const user = await User.findById(decoded.userId);
        if (!user) throw new Error();

        const tokens = generateTokens(user);
        return tokens;
    } catch {
        throw new AppError("Invalid or expired refresh token", 401);
    }
};

export const getMe = async (id: string) => {
    const user = await User.findById(id);
    if (!user) {
        throw new AppError("User not found", 404);
    }
    return formatUser(user);
};

export const forgotPassword = async (email: string) => {
    const user = await User.findOne({ email });
    if (!user) {
        throw new AppError("User not found with this email", 404);
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 3600000);
    await user.save();

    const resetUrl = `${env.FRONTEND_URL}/reset-password/${resetToken}`;
    const template = forgotPasswordTemplate(user.name, resetUrl);

    await sendEmail({
        to: user.email,
        subject: template.subject,
        html: template.html,
        text: template.text,
    });
};

export const resetPassword = async (token: string, password: string) => {
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
        throw new AppError("Token is invalid or has expired", 400);
    }

    user.password = await hashPassword(password);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
};

export const updatePassword = async (userId: string, data: { oldPassword: string, newPassword: string }) => {
    const user = await User.findById(userId);
    if (!user) {
        throw new AppError("User not found", 404);
    }

    const { oldPassword, newPassword } = data;

    if (!user.password) {
        throw new AppError("This account does not have a local password. Please use reset password to set one.", 400);
    }

    const isMatch = await comparePassword(oldPassword, user.password);
    if (!isMatch) {
        throw new AppError("Invalid password, please enter the correct password", 401);
    }

    user.password = await hashPassword(newPassword);
    await user.save();
};

const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

interface GoogleUserInfo {
    email: string;
    name: string;
    sub: string;
}

export const googleLogin = async (token: string) => {
    let payload: GoogleUserInfo | null = null;

    try {
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: env.GOOGLE_CLIENT_ID,
        });
        const googlePayload = ticket.getPayload();
        if (googlePayload) {
            payload = {
                email: googlePayload.email || "",
                name: googlePayload.name || "",
                sub: googlePayload.sub,
            };
        }
    } catch (error) {
        try {
            const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!userInfoResponse.ok) {
                throw new Error('Failed to fetch user info from Google');
            }

            payload = await userInfoResponse.json() as GoogleUserInfo;
        } catch (innerError) {
            throw new AppError('Google authentication failed', 401);
        }
    }

    if (!payload || !payload.email) {
        throw new AppError("Invalid Google token data", 400);
    }

    const { email, name, sub: googleId } = payload;

    let user = await User.findOne({ email });

    if (!user) {
        user = await User.create({
            email,
            name: name || email.split("@")[0],
            googleId,
            role: env.DEFAULT_ROLE as Role || Role.USER,
        });
    } else if (!user.googleId) {
        user.googleId = googleId;
        await user.save();
    }

    const tokens = generateTokens(user);
    return {
        user: formatUser(user),
        ...tokens,
    };
};
