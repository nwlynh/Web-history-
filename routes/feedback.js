const express = require('express');
const FeedbackController = require('../controllers/FeedbackController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth, requireContentManager } = require('../middleware/auth');
const { validateFeedback, validateFeedbackStatus, validateId } = require('../middleware/validators');

const router = express.Router();

router.post('/', requireAuth, validateFeedback, asyncHandler(FeedbackController.create));
router.get('/', requireAuth, requireContentManager, asyncHandler(FeedbackController.getAll));
router.put('/:id/status', requireAuth, requireContentManager, validateId, validateFeedbackStatus, asyncHandler(FeedbackController.updateStatus));
router.delete('/:id', requireAuth, requireContentManager, validateId, asyncHandler(FeedbackController.delete));

module.exports = router;
