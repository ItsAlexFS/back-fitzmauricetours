import asyncHandler from 'express-async-handler'
import User from '../models/userModel.js'
import jwt from 'jsonwebtoken'
import config from '../config/index.js'

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, countryOfResidence } = req.body

  const existingUser = await User.findOne({ email })
  if (existingUser) {
    res.status(400)
    throw new Error('An account with that email already exists')
  }

  const user = await User.create({
    name,
    email,
    password, 
    phone,
    countryOfResidence,
    role: 'customer'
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

export const getUsers = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    res.status(403)
    throw new Error('Not authorized')
  }
  const users = await User.find({ role: 'customer' }).select('name email')
  res.status(200).json({ users })
})

export const deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.user.id)

  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }

  res.status(204).send()
})