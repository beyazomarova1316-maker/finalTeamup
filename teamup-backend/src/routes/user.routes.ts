import { Router } from 'express';
import {
  getUserById,
  getUsers,
  updateProfile,
} from '../controllers/user.controller';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  getUsersQuerySchema,
  updateProfileSchema,
  userIdParamSchema,
} from '../validators/user.validator';

const router = Router();

router.get('/', optionalAuth, validate({ query: getUsersQuerySchema }), getUsers);
router.put(
  '/profile',
  requireAuth,
  validate({ body: updateProfileSchema }),
  updateProfile
);
router.get(
  '/:id',
  optionalAuth,
  validate({ params: userIdParamSchema }),
  getUserById
);

export default router;
