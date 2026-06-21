const express = require('express');
const AuthController = require('../controllers/AuthController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth } = require('../middleware/auth');
const { validateLogin, validateRegister } = require('../middleware/validators');

const router = express.Router();

router.post('/register', validateRegister, asyncHandler(AuthController.register));
router.post('/login', validateLogin, asyncHandler(AuthController.login));
router.get('/me', requireAuth, asyncHandler(AuthController.me));
router.post('/logout', requireAuth, asyncHandler(AuthController.logout));

module.exports = router;
