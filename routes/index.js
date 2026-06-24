const express = require('express');

const router = express.Router();

router.use('/auth', require('./auth'));
router.use('/users', require('./users'));
router.use('/events', require('./events'));
router.use('/nhan-vat', require('./characters'));
router.use('/locations', require('./locations'));
router.use('/event-types', require('./eventTypes'));
router.use('/sub-events', require('./subEvents'));
router.use('/upload', require('./uploads'));
router.use('/feedback', require('./feedback'));
router.use('/quiz', require('./quiz'));

module.exports = router;
