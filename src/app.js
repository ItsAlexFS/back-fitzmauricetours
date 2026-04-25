import express from 'express'
import userRoutes from './routes/userRoutes.js'
import errorHandler from './middleware/errorMiddleware.js'
import messageRoutes from './routes/messageRoutes.js'

const app = express()

app.use(express.json())

app.use('/v1/users', userRoutes)
app.use('/v1/messages', messageRoutes)

app.use((req, res, next) => {
  res.status(404)
  next(new Error(`Route ${req.originalUrl} not found`))
})

app.use(errorHandler)

export default app