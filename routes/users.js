const express = require('express');
const UserController = require('../controllers/UserController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { validateId, validateUserCreate, validateUserUpdate } = require('../middleware/validators');

const router = express.Router();

router.get('/', requireAuth, requireAdmin, asyncHandler(UserController.list));
router.post('/', requireAuth, requireAdmin, validateUserCreate, asyncHandler(UserController.create));
router.put('/:id', requireAuth, requireAdmin, validateId, validateUserUpdate, asyncHandler(UserController.update));
router.delete('/:id', requireAuth, requireAdmin, validateId, asyncHandler(UserController.remove));

module.exports = router;
