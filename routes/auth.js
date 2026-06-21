const express = require('express');
const AuthController = require('../controllers/AuthController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/login', asyncHandler(AuthController.login));
router.get('/me', requireAuth, asyncHandler(AuthController.me));

module.exports = router;
