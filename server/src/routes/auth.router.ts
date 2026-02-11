import { Router } from "express";
import UserController from "../controllers/User.controller";
import { verifyAccessToken, verifyRefreshToken } from "../middlewares/verifyTokens";
import upload from "../config/uploadConfig";


const authRouter = Router();


authRouter.post('/signUp', UserController.signUp);
authRouter.post('/signIn', UserController.signIn);
authRouter.get('/signOut', UserController.signOut);
authRouter.get('/refreshTokens', verifyRefreshToken, UserController.refreshTokens);
authRouter.put('/update', verifyAccessToken, UserController.updateUserById);
authRouter.delete('/delete', verifyAccessToken, UserController.deleteUserById);
authRouter.put('/uploadAvatar', verifyAccessToken, upload.single('avatar'), UserController.uploadAvatar);

export default authRouter;