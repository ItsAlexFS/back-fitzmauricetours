import jwt from 'jsonwebtoken'
import asyncHandler from 'express-async-handler'
import User from '../models/userModel.js'
import config from '../config/index.js'

const protect = asyncHandler(async (req, res, next) => {
  // Step 1 — check if a token was sent in the request headers
  // Client must send: Authorization: Bearer <token>
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401)
    throw new Error('Not authorized, no token provided')
  }

  // Step 2 — extract the actual token from "Bearer <token>"
  const token = authHeader.split(' ')[1]

  // Step 3 — verify the token is valid and not expired
  const decoded = jwt.verify(token, config.auth.jwtSecret)

  // Step 4 — find the user that the token belongs to
  const user = await User.findById(decoded.id)
  if (!user) {
    res.status(401)
    throw new Error('Not authorized, user no longer exists')
  }

  // Step 5 — attach user to req so controllers can use it
  // This is why in controllers we can do req.user.id
  req.user = user

  next()
})

export default protect