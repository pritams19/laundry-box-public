import { Request, Response, NextFunction } from 'express';
import {
  createUser,
  getUserById,
  listUsers,
  updateUserProfile,
  updateUserPassword,
  deleteUser,
} from './users.service';

export const createUserController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    const data = await createUser(req.body, user);
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getUserByIdController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.params.userId;
    const data = await getUserById(userId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const listUsersController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await listUsers(req.user);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const updateUserProfileController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.params.userId;
    const user = req.user;
    const data = await updateUserProfile(userId, req.body, user);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const updateUserPasswordController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.params.userId;
    const user = req.user;
    const data = await updateUserPassword(userId, req.body, user);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const deleteUserController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.params.userId;
    const user = req.user;
    await deleteUser(userId, user);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};
