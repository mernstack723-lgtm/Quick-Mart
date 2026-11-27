import express from "express";

import {
    getAllUsers,
    getUserById,
    deleteUser,
    updateUser
} from '../Controller/adminController.js';

import authMiddleware from "../Middleware/authMiddleware.js";
import adminMiddleware from "../Middleware/adminMiddleware.js";

const adminRouter = express.Router();

adminRouter.get(
    "/users",
    authMiddleware,
    adminMiddleware,
    getAllUsers
);

adminRouter.get(
    "/users/:id",
    authMiddleware,
    adminMiddleware,
    getUserById
);

adminRouter.put(
    "/users/:id",
    authMiddleware,
    adminMiddleware,
    updateUser
);

adminRouter.delete(
    "/users/:id",
    authMiddleware,
    adminMiddleware,
    deleteUser
);

export default adminRouter;