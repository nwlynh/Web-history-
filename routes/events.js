const express = require('express');
const EventController = require('../controllers/EventController');
const asyncHandler = require('../middleware/asyncHandler');
const { validateEvent, validateId } = require('../middleware/validators');

const router = express.Router();

router.get('/', asyncHandler(EventController.getAll));
router.get('/:id', validateId, asyncHandler(EventController.getById));
router.post('/', validateEvent, asyncHandler(EventController.create));
router.put('/:id', validateId, validateEvent, asyncHandler(EventController.update));
router.delete('/:id', validateId, asyncHandler(EventController.delete));

module.exports = router;
