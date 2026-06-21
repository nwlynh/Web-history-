const express = require('express');
const SubEventController = require('../controllers/SubEventController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth, requireContentManager } = require('../middleware/auth');
const { validateId, validateSubEvent } = require('../middleware/validators');

const router = express.Router();

router.get('/', asyncHandler(SubEventController.getAll));
router.get('/:id', validateId, asyncHandler(SubEventController.getById));
router.post('/', requireAuth, requireContentManager, validateSubEvent, asyncHandler(SubEventController.create));
router.put('/:id', requireAuth, requireContentManager, validateId, validateSubEvent, asyncHandler(SubEventController.update));
router.delete('/:id', requireAuth, requireContentManager, validateId, asyncHandler(SubEventController.delete));

module.exports = router;
