import { Document } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email?: string;
    phone: string;
    password: string;
    avatar?: string;
    role: number;
    active: boolean;
    t1?: String;
    t2?: String;
    t3?: String;
    createdAt: Date;
    updatedAt: Date;
    signAccessToken(): string;
    comparePassword(enteredPassword: string): Promise<boolean>;
}

export interface IUpdateUserPasswordReq {
    oldPassword: string;
    newPassword: string;
}

export interface IUpdatePasswordByRootAdminReq {
    pwdResetKey: string;
    userEmail: string;
    newPassword: string;
}

export interface IUpdateUserRoleReq {
    id: string;
    role: number;
}
