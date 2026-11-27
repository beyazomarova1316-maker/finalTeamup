import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getProjectById,
  getProjects,
  updateProject,
  updateProjectStatus,
} from '../controllers/project.controller';
import { createRequest } from '../controllers/request.controller';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createProjectSchema,
  getProjectsQuerySchema,
  projectIdParamSchema,
  updateProjectSchema,
  updateProjectStatusSchema,
} from '../validators/project.validator';
import { createTeamRequestSchema } from '../validators/request.validator';

const router = Router();

router.get(
  '/',
  optionalAuth,
  validate({ query: getProjectsQuerySchema }),
  getProjects
);
router.get(
  '/:id',
  optionalAuth,
  validate({ params: projectIdParamSchema }),
  getProjectById
);
router.post('/', requireAuth, validate({ body: createProjectSchema }), createProject);
router.put(
  '/:id',
  requireAuth,
  validate({ params: projectIdParamSchema, body: updateProjectSchema }),
  updateProject
);
router.patch(
  '/:id/status',
  requireAuth,
  validate({ params: projectIdParamSchema, body: updateProjectStatusSchema }),
  updateProjectStatus
);
router.delete(
  '/:id',
  requireAuth,
  validate({ params: projectIdParamSchema }),
  deleteProject
);

router.post(
  '/:id/requests',
  requireAuth,
  validate({ params: projectIdParamSchema, body: createTeamRequestSchema }),
  createRequest
);

export default router;
