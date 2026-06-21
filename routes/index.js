const express = require('express');

const router = express.Router();

router.use('/auth', require('./auth'));
router.use('/events', require('./events'));
router.use('/nhan-vat', require('./characters'));
router.use('/locations', require('./locations'));
router.use('/event-types', require('./eventTypes'));
router.use('/sub-events', require('./subEvents'));
router.use('/upload', require('./uploads'));
router.use('/images', require('./images'));
router.use('/feedback', require('./feedback'));

module.exports = router;
