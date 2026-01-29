import { Request, Response, NextFunction } from "express";
import { verifyAccessToken, JwtPayload } from "../utils/jwt";
import { Role } from "../constants/roles.constants";
import { AuthUser } from "../modules/users/user.types";

interface AuthRequest extends Request {
    user?: AuthUser;
}

export const authMiddleware = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const token = authHeader.split(" ")[1];
        const decoded = verifyAccessToken(token) as JwtPayload;

        req.user = {
            id: decoded.userId,
            role: decoded.role,
        };

        next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};
