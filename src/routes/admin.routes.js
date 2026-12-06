const express = require('express');

const { Router } = express;
const adminController = require('../controllers/adminController');
const { adminAuth } = require('../middlewares/auth.middleware');

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const router = Router();

router.post('/login', wrap(adminController.login));
router.post(
  '/products/import-text',
  express.text({ type: 'text/plain', limit: '10mb' }),
  wrap(adminController.importProducts),
);

router.use(adminAuth);

router.get('/orders', wrap(adminController.getOrders));
router.patch('/orders/:id/status', wrap(adminController.updateOrderStatus));

router.get('/products', wrap(adminController.getProducts));
router.post('/products', wrap(adminController.createProduct));
router.put('/products/:id', wrap(adminController.updateProduct));
router.delete('/products/:id', wrap(adminController.deleteProduct));
router.post('/products/import', wrap(adminController.importProducts));

module.exports = router;
