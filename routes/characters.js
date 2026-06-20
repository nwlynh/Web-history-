const express = require('express');
const CharacterController = require('../controllers/CharacterController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth } = require('../middleware/auth');
const { validateCharacter, validateId } = require('../middleware/validators');

const router = express.Router();

router.get('/', asyncHandler(CharacterController.getAll));
router.get('/:id', validateId, asyncHandler(CharacterController.getById));
router.post('/', requireAuth, validateCharacter, asyncHandler(CharacterController.create));
router.put('/:id', requireAuth, validateId, validateCharacter, asyncHandler(CharacterController.update));
router.delete('/:id', requireAuth, validateId, asyncHandler(CharacterController.delete));

module.exports = router;
