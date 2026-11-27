import { Router } from 'express';
import {
  deleteRequest,
  getReceivedRequests,
  getSentRequests,
  respondToRequest,
} from '../controllers/request.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  requestIdParamSchema,
  respondTeamRequestSchema,
} from '../validators/request.validator';

const router = Router();

router.use(requireAuth);

router.get('/received', getReceivedRequests);
router.get('/sent', getSentRequests);
router.patch(
  '/:id/status',
  validate({ params: requestIdParamSchema, body: respondTeamRequestSchema }),
  respondToRequest
);
router.delete(
  '/:id',
  validate({ params: requestIdParamSchema }),
  deleteRequest
);

export default router;
