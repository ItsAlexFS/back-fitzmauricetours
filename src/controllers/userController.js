import asyncHandler from 'express-async-handler'
import User from '../models/userModel.js'
import jwt from 'jsonwebtoken'
import config from '../config/index.js'

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, countryOfResidence } = req.body

  // Check duplicate email
  const existingUser = await User.findOne({ email })
  if (existingUser) {
    res.status(400)
    throw new Error('An account with that email already exists')
  }

  // Create user (password hashing happens in the model)
  const user = await User.create({
    name,
    email,
    password,
    phone,
    countryOfResidence,
  })

  const token = jwt.sign(
    { id: user._id },
    config.auth.jwtSecret,
    { expiresIn: config.auth.jwtExpiration }
  )

  res.status(201).json({
    message: 'Account created successfully',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  // Need +password because select:false in model
  const user = await User.findOne({ email }).select('+password')
  if (!user || !(await user.comparePassword(password))) {
    res.status(401)
    throw new Error('Incorrect email or password')
  }

  const token = jwt.sign(
    { id: user._id },
    config.auth.jwtSecret,
    { expiresIn: config.auth.jwtExpiration }
  )

  res.status(200).json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  })
})

export const getProfile = asyncHandler(async (req, res) => {
  // req.user is attached by auth.middleware.js
  const user = await User.findById(req.user.id)
  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }

  res.status(200).json({ user })
})

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user.id,
    req.body,
    { new: true, runValidators: true }
  )

  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }

  res.status(200).json({ user })
})

export const deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.user.id)

  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }

  res.status(204).send()
})