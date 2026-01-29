import { Document } from "mongoose";
import { Role } from "../../constants/roles.constants";


export interface IUser extends Document {
    name: string;
    email: string;
    password?: string;
    googleId?: string;
    role: Role;
    resetPasswordToken?: string;
    resetPasswordExpires?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface AuthUser {
    id: string;
    role: Role;
}
