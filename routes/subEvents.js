const express = require('express');
const SubEventController = require('../controllers/SubEventController');
const asyncHandler = require('../middleware/asyncHandler');
const { validateId, validateSubEvent } = require('../middleware/validators');

const router = express.Router();

router.get('/', asyncHandler(SubEventController.getAll));
router.get('/:id', validateId, asyncHandler(SubEventController.getById));
router.post('/', validateSubEvent, asyncHandler(SubEventController.create));
router.put('/:id', validateId, validateSubEvent, asyncHandler(SubEventController.update));
router.delete('/:id', validateId, asyncHandler(SubEventController.delete));

module.exports = router;
