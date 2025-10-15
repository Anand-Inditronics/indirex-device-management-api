import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validate } from '../../middleware/validation.middleware';
import { authMiddleware } from '../../middleware/auth.middleware';

const router = Router();
const authController = new AuthController();

router.post('/register', validate, authController.register.bind(authController));
router.post('/login', validate, authController.login.bind(authController));
router.post('/refresh', validate, authController.refresh.bind(authController));
router.post('/change-password', validate, authMiddleware, authController.changePassword.bind(authController));
router.post('/users', validate, authMiddleware, authController.createUser.bind(authController));
router.put('/users/:id', validate, authMiddleware, authController.updateUser.bind(authController));
router.delete('/users/:id', authMiddleware, authController.deleteUser.bind(authController));
router.get('/users', authMiddleware, authController.listUsers.bind(authController));

export default router; 