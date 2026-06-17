const express = require('express');
const EventTypeController = require('../controllers/EventTypeController');
const asyncHandler = require('../middleware/asyncHandler');
const { validateEventType } = require('../middleware/validators');

const router = express.Router();

router.get('/', asyncHandler(EventTypeController.getAll));
router.get('/:id', asyncHandler(EventTypeController.getById));
router.post('/', validateEventType, asyncHandler(EventTypeController.create));
router.put('/:id', validateEventType, asyncHandler(EventTypeController.update));
router.delete('/:id', asyncHandler(EventTypeController.delete));

module.exports = router;
