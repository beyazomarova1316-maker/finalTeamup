import { Router } from 'express';
import {
  deleteAdminProject,
  deleteAdminUser,
  getAdminProjects,
  getAdminStats,
  getAdminUsers,
  toggleUserStatus,
  updateAdminProjectStatus,
} from '../controllers/admin.controller';
import { requireAdmin, requireAuth } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  adminIdParamSchema,
  adminSearchQuerySchema,
  adminUpdateProjectStatusSchema,
} from '../validators/admin.validator';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/stats', getAdminStats);

router.get(
  '/users',
  validate({ query: adminSearchQuerySchema }),
  getAdminUsers
);
router.patch(
  '/users/:id/toggle-status',
  validate({ params: adminIdParamSchema }),
  toggleUserStatus
);
router.delete(
  '/users/:id',
  validate({ params: adminIdParamSchema }),
  deleteAdminUser
);

router.get(
  '/projects',
  validate({ query: adminSearchQuerySchema }),
  getAdminProjects
);
router.patch(
  '/projects/:id/status',
  validate({
    params: adminIdParamSchema,
    body: adminUpdateProjectStatusSchema,
  }),
  updateAdminProjectStatus
);
router.delete(
  '/projects/:id',
  validate({ params: adminIdParamSchema }),
  deleteAdminProject
);

export default router;
