import { Router } from 'express';
import { createEnquiry, listEnquiries, changeEnquiryStatus, deleteEnquiry } from '../controllers/enquiryController.js';
import { adminAuth } from '../middleware/adminAuth.js';
const router=Router();
router.post('/',createEnquiry);
router.get('/admin/all',adminAuth,listEnquiries);
router.patch('/admin/:id/status',adminAuth,changeEnquiryStatus);
router.delete('/admin/:id',adminAuth,deleteEnquiry);
export default router;
