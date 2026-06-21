const express = require('express');
const LocationController = require('../controllers/LocationController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth } = require('../middleware/auth');
const { validateId, validateLocation } = require('../middleware/validators');

const router = express.Router();

router.get('/', asyncHandler(LocationController.getAll));
router.get('/:id', validateId, asyncHandler(LocationController.getById));
router.post('/', requireAuth, validateLocation, asyncHandler(LocationController.create));
router.put('/:id', requireAuth, validateId, validateLocation, asyncHandler(LocationController.update));
router.delete('/:id', requireAuth, validateId, asyncHandler(LocationController.delete));

module.exports = router;
