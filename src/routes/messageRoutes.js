import express from 'express'
import * as messageController from '../controllers/messageController.js'
import protect from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect)

router.post('/', messageController.sendMessage)
router.get('/inbox', messageController.getInbox)
router.get('/sent', messageController.getSent)
router.get('/:id', messageController.getMessage)
router.delete('/:id', messageController.deleteMessage)

export default router