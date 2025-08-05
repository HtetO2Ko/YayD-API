import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import CatchAsyncError from "./catchAsyncErrors";
import { ErrorHandler } from '../utils';
import { IUser } from '../modules/user/IUser';
import UserModel from '../modules/user/user.model';

// Extend Express Request interface to include user property
declare module 'express-serve-static-core' {
    interface Request {
        user?: IUser;
    }
}

interface DecodedToken extends JwtPayload {
    id: string;
}

// authenticated user
export const isAuthenticated = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new ErrorHandler("Please login to access this resource", 400));
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
        return next(new ErrorHandler("Please login to access this resource", 400));
    }

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN || '') as DecodedToken;
    if (!decoded) {
        return next(new ErrorHandler("Access token is not valid", 400));
    }

    const user = await UserModel.findById(decoded.id);
    if (!user) {
        return next(new ErrorHandler("Please login to access this resource", 400));
    }

    req.user = user;

    next();
});

export const authorizeRoles = (roles: number[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!roles.includes(req.user?.role || 0) && req.user?.role !== 100) {
            return next(new ErrorHandler(`You're not allowed to access this resource`, 403));
        }
        next();
    }
}
