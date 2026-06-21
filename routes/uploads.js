const express = require('express');
const UploadController = require('../controllers/UploadController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth, requireContentManager } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/', requireAuth, requireContentManager, upload.single('image'), asyncHandler(UploadController.uploadImage));

module.exports = router;
