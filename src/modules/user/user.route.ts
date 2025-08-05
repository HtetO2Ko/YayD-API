import express from 'express';
import { createUser, deleteUser, getAllUsers, getOneUser, getUserInfo, loginUser, registrationUser, updatePassword, updatePasswordByRootAdmin, updateUserInfo, updateUserInfoByAdmin, updateUserProfile, updateUserRole } from './user.controller';
import { authorizeRoles, isAuthenticated } from '../../middlewares';

const userRouter = express.Router();

userRouter.post(
    '/register', 
    registrationUser
);

userRouter.post(
    '/login', 
    loginUser
);

userRouter.post(
    '/create-user', 
    isAuthenticated,
    authorizeRoles([1, 2]),
    createUser,
);

userRouter.get(
    '/me', 
    isAuthenticated, 
    getUserInfo
);

userRouter.put(
    '/update-user-info', 
    isAuthenticated, 
    updateUserInfo
);

userRouter.put(
    '/update-user-info-by-admin/:userId', 
    isAuthenticated, 
    authorizeRoles([1,2]),
    updateUserInfoByAdmin
);

userRouter.put(
    '/update-user-profile', 
    isAuthenticated, 
    updateUserProfile
);

userRouter.put(
    '/update-user-password', 
    isAuthenticated, 
    updatePassword
);

userRouter.put(
    '/update-user-password-by-root-admin', 
    updatePasswordByRootAdmin
);

userRouter.get(
    '/get-one-user/:userId', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    getOneUser
);

userRouter.get(
    '/get-all-users', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    getAllUsers
);

userRouter.put(
    '/update-user-role', 
    isAuthenticated, 
    authorizeRoles([1, 2]), 
    updateUserRole
);

userRouter.delete(
    '/delete-one-user/:id', 
    isAuthenticated, 
    authorizeRoles([2]), 
    deleteUser
);

export default userRouter;