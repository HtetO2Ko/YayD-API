import { NextFunction, Request, Response } from "express";
import { IUpdatePasswordByRootAdminReq, IUpdateUserPasswordReq, IUpdateUserRoleReq, IUser } from "./IUser";
import UserModel from "./user.model";
import { ErrorHandler, uploadImages } from "../../utils";
import { CatchAsyncError } from "../../middlewares";
import { upload } from "../../config/multerConfig";

// register user
export const registrationUser = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { name, email, password, phone, role, avatar } = req.body as Partial<IUser>;

        if (!name || !phone || !password) {
            return next(new ErrorHandler("Please enter all fields!", 400));
        }

        const isEmailExist = await UserModel.findOne({ email });
        if (isEmailExist) {
            return next(new ErrorHandler("Email already exists!", 400));
        }

        const isPhoneExist = await UserModel.findOne({ phone });
        if (isPhoneExist) {
            return next(new ErrorHandler("Phone already exists!", 400));
        }

        const user = await UserModel.create({ name, email, password, phone, role, avatar, });

        res.status(201).json({
            success: true,
            message: user ? 'Registered successfully!' : 'Something went wrong!'
        });
    }
);


// create user
export const createUser = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { name, email, password, phone, role, avatar, active } = req.body as Partial<IUser>;

        if (!name || !phone || !password || role === undefined || active === undefined) {
            return next(new ErrorHandler("Please enter all fields!", 400));
        }

        const isEmailExist = await UserModel.findOne({ email });
        if (isEmailExist) {
            return next(new ErrorHandler("Email already exists!", 400));
        }

        const isPhoneExist = await UserModel.findOne({ phone });
        if (isPhoneExist) {
            return next(new ErrorHandler("Phone already exists!", 400));
        }

        const user = await UserModel.create({ name, email, password, phone, role, avatar, active });

        res.status(201).json({
            success: true,
            message: user ? 'Created user successfully!' : 'Something went wrong!'
        });
    }
);


// Login user
export const loginUser = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { phone, password } = req.body as Partial<IUser>;

        if (!phone || !password) {
            return next(new ErrorHandler("Please enter phone and password!", 400));
        }

        const user = await UserModel.findOne({ phone }).select('+password') as IUser | null;

        if (!user) {
            return next(new ErrorHandler("Invalid credentials!", 400));
        }

        const isPasswordMatch = await user.comparePassword(password);
        if (!isPasswordMatch) {
            return next(new ErrorHandler("Invalid credentials!", 400));
        }

        const accessToken = user.signAccessToken();

        res.status(200).json({
            success: true,
            accessToken,
            user
        });
    }
);


// get user info
export const getUserInfo = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const userId = req.user?._id as string;
        const user = await UserModel.findById(userId.toString()) as IUser | null;

        if (!user) {
            return next(new ErrorHandler("User not found!", 404));
        }
        const refreshToken = user.signAccessToken();

        res.status(200).json({
            success: true,
            refreshToken,
            user
        });
    }
);


// update user info
export const updateUserInfo = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { name, email, phone, active, avatar } = req.body as Partial<IUser>;
        const userId = req.user?._id;
        const user = await UserModel.findById(userId) as IUser | null;

        if (!user) {
            return next(new ErrorHandler("User not found!", 404));
        }

        if (email !== user.email) {
            const isEmailExist = await UserModel.findOne({ email });
            if (isEmailExist) {
                return next(new ErrorHandler("Email already exists!", 400));
            }
            user.email = email;
        }

        if (phone !== user.phone) {
            const isPhoneExist = await UserModel.findOne({ phone });
            if (isPhoneExist) {
                return next(new ErrorHandler("Phone already exists!", 400));
            }
            user.phone = phone;
        }

        if (name) user.name = name;
        if (avatar) user.avatar = avatar;
        if (active !== user.active) user.active = active;

        const updatedUser = await user.save();

        res.status(200).json({
            success: true,
            updatedUser
        });
    }
);

// update user info by admin
export const updateUserInfoByAdmin = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { userId } = req.params as { userId: string };
        const { name, email, phone, active, avatar } = req.body as Partial<IUser>;
        const user = await UserModel.findById(userId) as IUser | null;

        if (!user) {
            return next(new ErrorHandler("User not found!", 404));
        }

        if (email !== user.email) {
            const isEmailExist = await UserModel.findOne({ email });
            if (isEmailExist) {
                return next(new ErrorHandler("Email already exists!", 400));
            }
            user.email = email;
        }

        if (phone !== user.phone) {
            const isPhoneExist = await UserModel.findOne({ phone });
            if (isPhoneExist) {
                return next(new ErrorHandler("Phone already exists!", 400));
            }
            user.phone = phone;
        }

        if (name) user.name = name;
        if (avatar) user.avatar = avatar;
        if (active !== user.active) user.active = active;

        const updatedUser = await user.save();

        res.status(200).json({
            success: true,
            updatedUser
        });
    }
);

// update user profile
export const updateUserProfile = [
    upload.array('avatar'),
    CatchAsyncError(
        async (
            req: Request, 
            res: Response, 
            next: NextFunction
        ) => {
            const userId = req.user?._id;
            const user = await UserModel.findById(userId) as IUser | null;
            if (!user) {
                    return next(new ErrorHandler("User not found!", 404));
            }

            if(req.files) {
                try {
                    const files = req.files as Express.Multer.File[];
                    const publicUrls = await uploadImages(files, 'avatar', user.avatar ? [user.avatar] : []);
                    user.avatar = publicUrls[0];
                    const updatedUser = await user.save();

                    return res.status(200).json({
                        success: true,
                        updatedUser
                    });
                } catch (err) {
                    return next(err);
                }
            } else {
                return next(new ErrorHandler("No file uploaded!", 400));
            }
        })
]

// update user password
export const updatePassword = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { oldPassword, newPassword } = req.body as IUpdateUserPasswordReq;
        const userId = req.user?._id;

        if (!oldPassword || !newPassword) {
            return next(new ErrorHandler("Please enter old and new password!", 400));
        }

        const user = await UserModel.findById(userId).select('+password') as IUser | null;
        if (!user || !user.password) {
            return next(new ErrorHandler("Invalid user!", 400));
        }

        const isPasswordMatch = await user.comparePassword(oldPassword);
        if (!isPasswordMatch) {
            return next(new ErrorHandler("Invalid old password!", 400));
        }

        user.password = newPassword;
        const updatedUser = await user.save();

        res.status(200).json({
            success: true,
            updatedUser
        });
    }
);


// update user password by root admin
export const updatePasswordByRootAdmin = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { pwdResetKey, userEmail, newPassword } = req.body as IUpdatePasswordByRootAdminReq;

        const user = await UserModel.findOne({ email: userEmail }).select('+password') as IUser | null;
        if (!user) {
            return next(new ErrorHandler("User Not Found!", 404));
        }

        const isCorrectKey = pwdResetKey === process.env.PWD_RESET_KEY;
        if (!isCorrectKey) {
            return next(new ErrorHandler("Incorrect Reset Key!", 403));
        }

        user.password = newPassword;
        const updatedUser = await user.save();

        res.status(200).json({
            success: true,
            message: updatedUser ? "Updated password successfully!" : "Something went wrong!"
        });
    }
);


// get all users only admin
export const getAllUsers = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const users = await UserModel.find().sort({ createdAt: -1 }) as IUser[];

        res.status(200).json({
            success: true,
            users
        });
    }
);

export const getOneUser = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { userId } = req.params;
        const user = await UserModel.findById(userId) as IUser;
        if (!user) {
            return next(new ErrorHandler('User not found!', 404));
        }

        res.status(200).json({
            success: true,
            user
        });
    }
);


// update user role only admin
export const updateUserRole = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { id, role } = req.body as IUpdateUserRoleReq;

        if (typeof role !== 'number') {
            return next(new ErrorHandler('Role must be a number!', 400));
        }

        const user = await UserModel.findById(id) as IUser | null;
        if (!user) {
            return next(new ErrorHandler('User not found!', 404));
        }

        user.role = role;
        const updatedUser = await user.save();

        res.status(201).json({
            success: true,
            updatedUser
        });
    }
);


// delete user only admin
export const deleteUser = CatchAsyncError(
    async (
        req: Request, 
        res: Response, 
        next: NextFunction
    ) => {
        const { id } = req.params as { id: string };

        const user = await UserModel.findById(id) as IUser | null;
        if (!user) {
            return next(new ErrorHandler("User not found!", 404));
        }
        await user.deleteOne();

        res.status(200).json({
            success: true,
            message: "User deleted successfully"
        });
    }
);
