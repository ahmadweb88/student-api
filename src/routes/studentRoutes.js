// Student routes, mounted at /api/students in app.js
// "auth" = the route needs a valid token.

const express = require('express');
const studentController = require('../controllers/studentController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', studentController.list); // public
// IMPORTANT: /me must come BEFORE /:id, otherwise Express would treat "me" as an id.
router.get('/me', auth, studentController.me); // token
router.get('/:id', studentController.getOne); // public
router.put('/:id', auth, studentController.update); // token
router.delete('/:id', auth, studentController.remove); // token

module.exports = router;
