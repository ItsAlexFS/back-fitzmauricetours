import asyncHandler from 'express-async-handler'
import Message from '../models/messageModel.js'
import User from '../models/userModel.js'

export const sendMessage = asyncHandler(async (req, res) => {
  const { subject, body, recipientId } = req.body

  let recipientId_final

  if (req.user.role === 'admin') {
    if (!recipientId) {
      res.status(400)
      throw new Error('You must provide a recipientId')
    }

    const customer = await User.findById(recipientId)
    if (!customer || customer.role !== 'customer') {
      res.status(404)
      throw new Error('Customer not found')
    }

    recipientId_final = customer._id

  } else {
    const admin = await User.findOne({ role: 'admin' })
    if (!admin) {
      res.status(404)
      throw new Error('No admin found')
    }

    recipientId_final = admin._id
  }

  const message = await Message.create({
    sender: req.user._id,
    recipient: recipientId_final,
    subject,
    body,
  })

  res.status(201).json({ message })
})

export const getInbox = asyncHandler(async (req, res) => {
  const messages = await Message.find({ recipient: req.user._id })
    .populate('sender', 'name email')
    .sort({ createdAt: -1 }) //nuevos mensajes arriba

  res.status(200).json({ messages })
})

export const getSent = asyncHandler(async (req, res) => {
  const messages = await Message.find({ sender: req.user._id })
    .populate('recipient', 'name email')
    .sort({ createdAt: -1 })
  res.status(200).json({ messages })
})

export const getMessage = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id)
    .populate('sender', 'name email')
    .populate('recipient', 'name email')

  if (!message) {
    res.status(404)
    throw new Error('Message not found')
  }

  const isRecipient = message.recipient._id.equals(req.user._id)
  const isSender = message.sender._id.equals(req.user._id)

  if (!isRecipient && !isSender) {
    res.status(403)
    throw new Error('Not authorized to read this message')
  }

  if (isRecipient && !message.isRead) {
    message.isRead = true
    await message.save()
  }
  res.status(200).json({ message })
})

export const deleteMessage = asyncHandler(async (req, res) => { //TODO: que solo se borre del inbox de quien lo borro y no de la db
  const message = await Message.findById(req.params.id)

  if (!message) {
    res.status(404)
    throw new Error('Message not found')
  }

  const isRecipient = message.recipient.equals(req.user._id)
  const isSender = message.sender.equals(req.user._id)

  if (!isRecipient && !isSender) {
    res.status(403)
    throw new Error('Not authorized to delete this message')
  }

  await Message.findByIdAndDelete(req.params.id)
  res.status(204).send()
})