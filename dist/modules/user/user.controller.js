"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUser = exports.updateUserRole = exports.getOneUser = exports.getAllUsers = exports.updatePasswordByRootAdmin = exports.updatePassword = exports.updateUserProfile = exports.updateUserInfoByAdmin = exports.updateUserInfo = exports.getUserInfo = exports.loginUser = exports.createUser = exports.registrationUser = void 0;
const user_model_1 = __importDefault(require("./user.model"));
const utils_1 = require("../../utils");
const middlewares_1 = require("../../middlewares");
const multerConfig_1 = require("../../config/multerConfig");
// register user
exports.registrationUser = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { name, email, password, phone, avatar } = req.body;
    if (!name || !phone || !password) {
        return next(new utils_1.ErrorHandler("Please enter all fields!", 400));
    }
    const isEmailExist = await user_model_1.default.findOne({ email });
    if (isEmailExist) {
        return next(new utils_1.ErrorHandler("Email already exists!", 400));
    }
    const isPhoneExist = await user_model_1.default.findOne({ phone });
    if (isPhoneExist) {
        return next(new utils_1.ErrorHandler("Phone already exists!", 400));
    }
    const user = await user_model_1.default.create({ name, email, password, phone, avatar });
    res.status(201).json({
        success: true,
        message: user ? 'Registered successfully!' : 'Something went wrong!'
    });
});
// create user
exports.createUser = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { name, email, password, phone, role, avatar, active } = req.body;
    if (!name || !phone || !password || role === undefined || active === undefined) {
        return next(new utils_1.ErrorHandler("Please enter all fields!", 400));
    }
    const isEmailExist = await user_model_1.default.findOne({ email });
    if (isEmailExist) {
        return next(new utils_1.ErrorHandler("Email already exists!", 400));
    }
    const isPhoneExist = await user_model_1.default.findOne({ phone });
    if (isPhoneExist) {
        return next(new utils_1.ErrorHandler("Phone already exists!", 400));
    }
    const user = await user_model_1.default.create({ name, email, password, phone, role, avatar, active });
    res.status(201).json({
        success: true,
        message: user ? 'Created user successfully!' : 'Something went wrong!'
    });
});
// Login user
exports.loginUser = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { phone, password } = req.body;
    if (!phone || !password) {
        return next(new utils_1.ErrorHandler("Please enter phone and password!", 400));
    }
    const user = await user_model_1.default.findOne({ phone }).select('+password');
    if (!user) {
        return next(new utils_1.ErrorHandler("Invalid credentials!", 400));
    }
    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
        return next(new utils_1.ErrorHandler("Invalid credentials!", 400));
    }
    const accessToken = user.signAccessToken();
    res.status(200).json({
        success: true,
        accessToken,
        user
    });
});
// get user info
exports.getUserInfo = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const userId = req.user?._id;
    const user = await user_model_1.default.findById(userId.toString());
    if (!user) {
        return next(new utils_1.ErrorHandler("User not found!", 404));
    }
    const refreshToken = user.signAccessToken();
    res.status(200).json({
        success: true,
        refreshToken,
        user
    });
});
// update user info
exports.updateUserInfo = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { name, email, phone, active, avatar } = req.body;
    const userId = req.user?._id;
    const user = await user_model_1.default.findById(userId);
    if (!user) {
        return next(new utils_1.ErrorHandler("User not found!", 404));
    }
    if (email !== user.email) {
        const isEmailExist = await user_model_1.default.findOne({ email });
        if (isEmailExist) {
            return next(new utils_1.ErrorHandler("Email already exists!", 400));
        }
        user.email = email;
    }
    if (phone !== user.phone) {
        const isPhoneExist = await user_model_1.default.findOne({ phone });
        if (isPhoneExist) {
            return next(new utils_1.ErrorHandler("Phone already exists!", 400));
        }
        user.phone = phone;
    }
    if (name)
        user.name = name;
    if (avatar)
        user.avatar = avatar;
    if (active !== user.active)
        user.active = active;
    const updatedUser = await user.save();
    res.status(200).json({
        success: true,
        updatedUser
    });
});
// update user info by admin
exports.updateUserInfoByAdmin = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { userId } = req.params;
    const { name, email, phone, active, avatar } = req.body;
    const user = await user_model_1.default.findById(userId);
    if (!user) {
        return next(new utils_1.ErrorHandler("User not found!", 404));
    }
    if (email !== user.email) {
        const isEmailExist = await user_model_1.default.findOne({ email });
        if (isEmailExist) {
            return next(new utils_1.ErrorHandler("Email already exists!", 400));
        }
        user.email = email;
    }
    if (phone !== user.phone) {
        const isPhoneExist = await user_model_1.default.findOne({ phone });
        if (isPhoneExist) {
            return next(new utils_1.ErrorHandler("Phone already exists!", 400));
        }
        user.phone = phone;
    }
    if (name)
        user.name = name;
    if (avatar)
        user.avatar = avatar;
    if (active !== user.active)
        user.active = active;
    const updatedUser = await user.save();
    res.status(200).json({
        success: true,
        updatedUser
    });
});
// update user profile
exports.updateUserProfile = [
    multerConfig_1.upload.array('avatar'),
    (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
        const userId = req.user?._id;
        const user = await user_model_1.default.findById(userId);
        if (!user) {
            return next(new utils_1.ErrorHandler("User not found!", 404));
        }
        if (req.files) {
            try {
                const files = req.files;
                const publicUrls = await (0, utils_1.uploadImages)(files, 'avatar', user.avatar ? [user.avatar] : []);
                user.avatar = publicUrls[0];
                const updatedUser = await user.save();
                return res.status(200).json({
                    success: true,
                    updatedUser
                });
            }
            catch (err) {
                return next(err);
            }
        }
        else {
            return next(new utils_1.ErrorHandler("No file uploaded!", 400));
        }
    })
];
// update user password
exports.updatePassword = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user?._id;
    if (!oldPassword || !newPassword) {
        return next(new utils_1.ErrorHandler("Please enter old and new password!", 400));
    }
    const user = await user_model_1.default.findById(userId).select('+password');
    if (!user || !user.password) {
        return next(new utils_1.ErrorHandler("Invalid user!", 400));
    }
    const isPasswordMatch = await user.comparePassword(oldPassword);
    if (!isPasswordMatch) {
        return next(new utils_1.ErrorHandler("Invalid old password!", 400));
    }
    user.password = newPassword;
    const updatedUser = await user.save();
    res.status(200).json({
        success: true,
        updatedUser
    });
});
// update user password by root admin
exports.updatePasswordByRootAdmin = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { pwdResetKey, userEmail, newPassword } = req.body;
    const user = await user_model_1.default.findOne({ email: userEmail }).select('+password');
    if (!user) {
        return next(new utils_1.ErrorHandler("User Not Found!", 404));
    }
    const isCorrectKey = pwdResetKey === process.env.PWD_RESET_KEY;
    if (!isCorrectKey) {
        return next(new utils_1.ErrorHandler("Incorrect Reset Key!", 403));
    }
    user.password = newPassword;
    const updatedUser = await user.save();
    res.status(200).json({
        success: true,
        message: updatedUser ? "Updated password successfully!" : "Something went wrong!"
    });
});
// get all users only admin
exports.getAllUsers = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const users = await user_model_1.default.find().sort({ createdAt: -1 });
    res.status(200).json({
        success: true,
        users
    });
});
exports.getOneUser = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { userId } = req.params;
    const user = await user_model_1.default.findById(userId);
    if (!user) {
        return next(new utils_1.ErrorHandler('User not found!', 404));
    }
    res.status(200).json({
        success: true,
        user
    });
});
// update user role only admin
exports.updateUserRole = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { id, role } = req.body;
    if (typeof role !== 'number') {
        return next(new utils_1.ErrorHandler('Role must be a number!', 400));
    }
    const user = await user_model_1.default.findById(id);
    if (!user) {
        return next(new utils_1.ErrorHandler('User not found!', 404));
    }
    user.role = role;
    const updatedUser = await user.save();
    res.status(201).json({
        success: true,
        updatedUser
    });
});
// delete user only admin
exports.deleteUser = (0, middlewares_1.CatchAsyncError)(async (req, res, next) => {
    const { id } = req.params;
    const user = await user_model_1.default.findById(id);
    if (!user) {
        return next(new utils_1.ErrorHandler("User not found!", 404));
    }
    await user.deleteOne();
    res.status(200).json({
        success: true,
        message: "User deleted successfully"
    });
});
//# sourceMappingURL=user.controller.js.map