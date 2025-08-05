"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const user_controller_1 = require("./user.controller");
const middlewares_1 = require("../../middlewares");
const userRouter = express_1.default.Router();
userRouter.post('/register', user_controller_1.registrationUser);
userRouter.post('/login', user_controller_1.loginUser);
userRouter.post('/create-user', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), user_controller_1.createUser);
userRouter.get('/me', middlewares_1.isAuthenticated, user_controller_1.getUserInfo);
userRouter.put('/update-user-info', middlewares_1.isAuthenticated, user_controller_1.updateUserInfo);
userRouter.put('/update-user-info-by-admin/:userId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), user_controller_1.updateUserInfoByAdmin);
userRouter.put('/update-user-profile', middlewares_1.isAuthenticated, user_controller_1.updateUserProfile);
userRouter.put('/update-user-password', middlewares_1.isAuthenticated, user_controller_1.updatePassword);
userRouter.put('/update-user-password-by-root-admin', user_controller_1.updatePasswordByRootAdmin);
userRouter.get('/get-one-user/:userId', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), user_controller_1.getOneUser);
userRouter.get('/get-all-users', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), user_controller_1.getAllUsers);
userRouter.put('/update-user-role', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([1, 2]), user_controller_1.updateUserRole);
userRouter.delete('/delete-one-user/:id', middlewares_1.isAuthenticated, (0, middlewares_1.authorizeRoles)([2]), user_controller_1.deleteUser);
exports.default = userRouter;
//# sourceMappingURL=user.route.js.map