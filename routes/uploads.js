const express = require('express');
const UploadController = require('../controllers/UploadController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/', requireAuth, upload.single('image'), asyncHandler(UploadController.uploadImage));

module.exports = router;
