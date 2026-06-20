const express = require('express');
const FeedbackController = require('../controllers/FeedbackController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth } = require('../middleware/auth');
const { validateFeedback, validateFeedbackStatus, validateId } = require('../middleware/validators');

const router = express.Router();

router.post('/', validateFeedback, asyncHandler(FeedbackController.create));
router.get('/', requireAuth, asyncHandler(FeedbackController.getAll));
router.put('/:id/status', requireAuth, validateId, validateFeedbackStatus, asyncHandler(FeedbackController.updateStatus));
router.delete('/:id', requireAuth, validateId, asyncHandler(FeedbackController.delete));

module.exports = router;
