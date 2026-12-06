const { Router } = require('express');
const cartController = require('../controllers/cartController');
const { telegramAuth } = require('../middlewares/auth.middleware');

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const router = Router();

router.get('/products', wrap(cartController.getProducts));
router.get('/me', telegramAuth, wrap(cartController.getMe));
router.get('/orders/my', telegramAuth, wrap(cartController.getMyOrders));
router.post('/orders', telegramAuth, wrap(cartController.createOrder));

module.exports = router;
