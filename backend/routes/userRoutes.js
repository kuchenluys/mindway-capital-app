import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import * as userController from '../controllers/userController.js';

const router = express.Router();

router.use(protect);

router.get('/', authorize('admin'), userController.listUsers);
router.post('/', authorize('admin'), userController.createUser);
router.get('/:id', userController.getUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', authorize('admin'), userController.deleteUser);

export default router;
