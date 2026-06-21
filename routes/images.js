const express = require('express');
const ImageController = require('../controllers/ImageController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth, requireContentManager } = require('../middleware/auth');
const { validateId, validateImage } = require('../middleware/validators');

const router = express.Router();

router.use(requireAuth, requireContentManager);
router.get('/', asyncHandler(ImageController.getAll));
router.post('/', validateImage, asyncHandler(ImageController.create));
router.put('/:id', validateId, validateImage, asyncHandler(ImageController.update));
router.delete('/:id', validateId, asyncHandler(ImageController.delete));

module.exports = router;
