const express = require('express');
const EventTypeController = require('../controllers/EventTypeController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth, requireContentManager } = require('../middleware/auth');
const { validateEventType } = require('../middleware/validators');

const router = express.Router();

router.get('/', asyncHandler(EventTypeController.getAll));
router.get('/:id', asyncHandler(EventTypeController.getById));
router.post('/', requireAuth, requireContentManager, validateEventType, asyncHandler(EventTypeController.create));
router.put('/:id', requireAuth, requireContentManager, validateEventType, asyncHandler(EventTypeController.update));
router.delete('/:id', requireAuth, requireContentManager, asyncHandler(EventTypeController.delete));

module.exports = router;
