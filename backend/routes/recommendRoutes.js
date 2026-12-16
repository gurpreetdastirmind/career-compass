import { Router } from 'express';
import { recommend } from '../controllers/recommendController.js';

const router = Router();
router.post('/', recommend);
export default router;