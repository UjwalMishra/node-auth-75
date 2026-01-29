import mongoose, { Schema } from "mongoose";
import { IUser } from "./user.types";
import { Role } from "../../constants/roles.constants";

const userSchema = new Schema<IUser>(
    {
        name:
        {
            type: String,
            required: true
        },
        email:
        {
            type: String,
            required: true,
            unique: true
        },
        password:
        {
            type: String,
            required: function (this: IUser) {
                return !this.googleId;
            }
        },
        googleId: {
            type: String,
            unique: true,
            sparse: true,
        },
        role: {
            type: String,
            enum: Object.values(Role),
            default: Role.USER,
        },
        resetPasswordToken: String,
        resetPasswordExpires: Date,
    },
    {
        timestamps: true,
    }
);

export const User = mongoose.model<IUser>("User", userSchema);
