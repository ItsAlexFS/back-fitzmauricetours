import jwt from 'jsonwebtoken'
import asyncHandler from 'express-async-handler'
import User from '../models/userModel.js'
import config from '../config/index.js'

const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization //checar si se manda bearer token

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401)
    throw new Error('No se ha proporcionado un token')
  }
  const token = authHeader.split(' ')[1]
  const decoded = jwt.verify(token, config.auth.jwtSecret)

  const user = await User.findById(decoded.id)
  if (!user) {
    res.status(401)
    throw new Error('El usuario no existe')
  }
  req.user = user
  next()
})

export default protect