const express = require('express');
const EventTypeController = require('../controllers/EventTypeController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth } = require('../middleware/auth');
const { validateEventType } = require('../middleware/validators');

const router = express.Router();

router.get('/', asyncHandler(EventTypeController.getAll));
router.get('/:id', asyncHandler(EventTypeController.getById));
router.post('/', requireAuth, validateEventType, asyncHandler(EventTypeController.create));
router.put('/:id', requireAuth, validateEventType, asyncHandler(EventTypeController.update));
router.delete('/:id', requireAuth, asyncHandler(EventTypeController.delete));

module.exports = router;
