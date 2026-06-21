const express = require('express');
const router = express.Router();
const { addPayment, addBulkPayments, getPayments, getViewerFinance } = require('../controllers/paymentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { addPayment: validateAddPayment } = require('../middleware/validate');

router.use(authMiddleware);

router.post('/', roleMiddleware('admin', 'owner'), validateAddPayment, addPayment);
router.post('/bulk', roleMiddleware('admin', 'owner'), addBulkPayments);
router.get('/', getPayments);
router.get('/finance/me', roleMiddleware('viewer'), getViewerFinance);
router.get('/finance/:viewerId', roleMiddleware('admin', 'owner'), getViewerFinance);

module.exports = router;
