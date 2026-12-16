import { Router } from 'express';
import { getQuestionnaire } from '../controllers/questionnaireController.js';

const router = Router();
router.get('/', getQuestionnaire);
export default router;