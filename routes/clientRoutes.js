const express = require('express');
const router = express.Router();

const { requireRole } = require('../middlewares/authMiddleware');
const { showClientHome } = require('../controllers/clientController');

router.get('/home', requireRole('Client'), showClientHome);

module.exports = router;