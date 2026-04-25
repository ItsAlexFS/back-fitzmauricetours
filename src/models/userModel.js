import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const phoneSchema = new mongoose.Schema({ //para el numero de telefono
  countryCode: {
    type: String,
    trim: true,
    default: '1', // 1 default porque la mayoria seran de usa
  },
  number: {
    type: String,
    trim: true,
  },
}, { _id: false })

const contactSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['instagram', 'facebook', 'twitter'],
    required: true,
  },
  value: {
    type: String,
    required: true,
    trim: true,
  },
}, { _id: false })

const userSchema = new mongoose.Schema( //usuarios
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, //para que no se vaya a queriar por accidente
    },
    phone: {
      type: phoneSchema,
    },
    countryOfResidence: {
      type: String,
      uppercase: true, //MX,US,CA
      trim: true,
    },
    contacts: {
      type: [contactSchema],
      default: [],
    },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer', // everyone starts as a customer
    },
  },
  {
    timestamps: true,
  }
)

//hashing contraseña
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 12)
})
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}


userSchema.methods.getFullPhone = function () {
  if (!this.phone?.number) return null
  return `+${this.phone.countryCode}${this.phone.number}`
}

const User = mongoose.model('User', userSchema)
export default User