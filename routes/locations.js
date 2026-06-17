const express = require('express');
const LocationController = require('../controllers/LocationController');
const asyncHandler = require('../middleware/asyncHandler');
const { validateId, validateLocation } = require('../middleware/validators');

const router = express.Router();

router.get('/', asyncHandler(LocationController.getAll));
router.get('/:id', validateId, asyncHandler(LocationController.getById));
router.post('/', validateLocation, asyncHandler(LocationController.create));
router.put('/:id', validateId, validateLocation, asyncHandler(LocationController.update));
router.delete('/:id', validateId, asyncHandler(LocationController.delete));

module.exports = router;
