import express from 'express'
import * as userController from '../controllers/userController.js'
import protect from '../middleware/authMiddleware.js'

const router = express.Router()

router.post('/register', userController.register)
router.post('/login', userController.login)

router.get('/', protect, userController.getUsers)
router.get('/me', protect, userController.getProfile)
router.put('/me', protect, userController.updateProfile)
router.delete('/me', protect, userController.deleteAccount)

export default router