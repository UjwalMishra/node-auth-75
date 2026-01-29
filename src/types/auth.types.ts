import { Role } from "../constants/roles.constants";

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterCredentials extends LoginCredentials {
    name: string;
}

export interface AuthResponse {
    user: {
        id: string;
        name: string;
        email: string;
        role: Role;
    };
    accessToken: string;
    refreshToken: string;
}
