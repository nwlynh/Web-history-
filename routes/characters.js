const express = require('express');
const CharacterController = require('../controllers/CharacterController');
const asyncHandler = require('../middleware/asyncHandler');
const { validateCharacter, validateId } = require('../middleware/validators');

const router = express.Router();

router.get('/', asyncHandler(CharacterController.getAll));
router.get('/:id', validateId, asyncHandler(CharacterController.getById));
router.post('/', validateCharacter, asyncHandler(CharacterController.create));
router.put('/:id', validateId, validateCharacter, asyncHandler(CharacterController.update));
router.delete('/:id', validateId, asyncHandler(CharacterController.delete));

module.exports = router;
