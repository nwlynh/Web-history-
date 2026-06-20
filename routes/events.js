const express = require('express');
const EventController = require('../controllers/EventController');
const asyncHandler = require('../middleware/asyncHandler');
const { optionalAuth, requireAuth } = require('../middleware/auth');
const { validateEvent, validateId } = require('../middleware/validators');

const router = express.Router();

router.get('/export/json', requireAuth, asyncHandler(EventController.exportAll));
router.get('/', optionalAuth, asyncHandler(EventController.getAll));
router.get('/:id', optionalAuth, validateId, asyncHandler(EventController.getById));
router.post('/', requireAuth, validateEvent, asyncHandler(EventController.create));
router.put('/:id', requireAuth, validateId, validateEvent, asyncHandler(EventController.update));
router.delete('/:id', requireAuth, validateId, asyncHandler(EventController.delete));

module.exports = router;
