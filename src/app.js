import express from 'express'
import userRoutes from './routes/userRoutes.js'
import errorHandler from './middleware/errorMiddleware.js'
import messageRoutes from './routes/messageRoutes.js'

const app = express()

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') return res.sendStatus(200)
  next()
})

app.use(express.json())

app.use('/v1/users', userRoutes)
app.use('/v1/messages', messageRoutes)

app.use((req, res, next) => {
  res.status(404)
  next(new Error(`Route ${req.originalUrl} not found`))
})

app.use(errorHandler)

export default app