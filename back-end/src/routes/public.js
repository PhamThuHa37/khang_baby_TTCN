const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const orderController = require('../controllers/orderController');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const auth = require('../middleware/auth');
const { checkRole } = auth;

const voucherService = require('../services/voucherService');

// Configure Multer for order returns
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '../../uploads/returns');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'return-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Public Product Routes
router.get('/products', productController.getAllProducts);
router.get('/products/:id', productController.getProductById);
router.get('/categories', productController.getCategories);

// Public Voucher Routes
router.get('/vouchers', async (req, res) => {
  try {
    const vouchers = await voucherService.getAllVouchers({ trang_thai: 'HOAT_DONG' });
    // Filter out expired vouchers or ones that haven't started yet
    const today = new Date().toISOString().split('T')[0];
    const validVouchers = vouchers.filter(v => {
      const tu = v.han_su_dung_tu ? new Date(v.han_su_dung_tu).toISOString().split('T')[0] : '1970-01-01';
      const den = v.han_su_dung_den ? new Date(v.han_su_dung_den).toISOString().split('T')[0] : '2099-12-31';
      return today >= tu && today <= den;
    });
    res.json({ ok: true, data: validVouchers });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Authenticated Storefront Route (Customer & Admin)
router.get('/orders/me', auth, orderController.getUserOrders);
router.post('/orders/:id/feedback', auth, orderController.updateFeedback);
router.post('/orders/:id/return', auth, upload.single('hinh_anh'), orderController.updateReturnRequest);
router.post('/orders', auth, checkRole('CUSTOMER', 'MANAGER', 'ONLINE_SALES', 'SALES', 'WAREHOUSE', 'MARKETING'), orderController.createOrder);

module.exports = router;
