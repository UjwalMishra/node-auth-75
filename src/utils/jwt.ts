import jwt from "jsonwebtoken";
import { env } from "../config/env.config";
import { Role } from "../constants/roles.constants";

export interface JwtPayload {
    userId: string;
    role: Role;
}


export interface RefreshTokenPayload {
    userId: string;
}




export const signAccessToken = (payload: JwtPayload): string => {
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
        expiresIn: env.JWT_ACCESS_EXPIRES as jwt.SignOptions["expiresIn"],
    });
};

export const verifyAccessToken = (token: string): JwtPayload => {
    return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
};

// refresh token
export const signRefreshToken = (
    payload: RefreshTokenPayload
): string => {
    return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
        expiresIn: env.JWT_REFRESH_EXPIRES as jwt.SignOptions["expiresIn"],
    });
};

export const verifyRefreshToken = (
    token: string
): RefreshTokenPayload => {
    return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
};
