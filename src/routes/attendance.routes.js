const express = require('express');
const router = express.Router();

const {
  registerEntry,
  registerExit,
  getAttendanceHistory,
  getTodaySummary
} = require('../controllers/attendance.controller');

router.post('/entry', registerEntry);
router.post('/exit', registerExit);
router.get('/history/:id_usuario', getAttendanceHistory);
router.get('/summary/:id_usuario', getTodaySummary);

module.exports = router;