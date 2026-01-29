import { Request, Response, NextFunction } from "express";
import { Role } from "../constants/roles.constants";
import { AuthUser } from "../modules/users/user.types";

interface AuthRequest extends Request {
    user?: AuthUser;
}

export const adminMiddleware = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    if (!req.user || req.user.role !== Role.ADMIN) {
        return res.status(403).json({
            success: false,
            message: "Admin access only",
        });
    }

    next();
};
