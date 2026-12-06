import express from 'express';
import { protect } from '../middleware/auth.js';
import { getStatus, saveConnection, deleteConnection, sync, getData } from '../controllers/brokerController.js';

const router = express.Router();
router.use(protect);

router.get('/ibkr', getStatus);
router.put('/ibkr', saveConnection);
router.delete('/ibkr', deleteConnection);
router.post('/ibkr/sync', sync);
router.get('/ibkr/data', getData);

export default router;
