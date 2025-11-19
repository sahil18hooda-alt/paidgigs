const express = require('express');
const router = express.Router();
const gigController = require('../controllers/gigController');
const auth = require('../middleware/auth');

router.post('/', auth, gigController.createGig);
router.get('/', gigController.getAllGigs);
router.get('/:id', gigController.getGigById);
router.delete('/:id', auth, gigController.deleteGig);

module.exports = router;
