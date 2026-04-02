const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto-js');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      encrypted: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      encrypted: true,
    },
    email: {
      type: String,
      sparse: true,
      lowercase: true,
      encrypted: true,
    },
    role: {
      type: String,
      enum: ['citizen', 'field_official', 'district', 'state', 'admin'],
      default: 'citizen',
    },
    district: {
      type: String,
      required: function () {
        return ['field_official', 'district', 'state'].includes(this.role);
      },
    },
    state: {
      type: String,
      required: function () {
        return ['field_official', 'district', 'state'].includes(this.role);
      },
    },
    penaltyCount: {
      type: Number,
      default: 0,
    },
    isBanned: {
      type: Boolean,
      default: false,
    },
    refreshToken: {
      type: String,
    },
    fcmToken: {
      type: String,
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'kn', 'ml'],
      default: 'en',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.encryptedFields;
        return ret;
      },
    },
  }
);

userSchema.pre('save', async function (next) {
  if (this.isModified('name')) {
    this.name = crypto.AES.encrypt(this.name, process.env.ENCRYPTION_KEY).toString();
  }
  if (this.isModified('phone')) {
    this.phone = crypto.AES.encrypt(this.phone, process.env.ENCRYPTION_KEY).toString();
  }
  if (this.isModified('email')) {
    this.email = crypto.AES.encrypt(this.email, process.env.ENCRYPTION_KEY).toString();
  }
  next();
});

userSchema.methods.compareName = async function (candidateName) {
  const decrypted = crypto.AES.decrypt(this.name, process.env.ENCRYPTION_KEY).toString(
    crypto.enc.Utf8
  );
  return decrypted === candidateName;
};

userSchema.methods.comparePhone = async function (candidatePhone) {
  const decrypted = crypto.AES.decrypt(this.phone, process.env.ENCRYPTION_KEY).toString(
    crypto.enc.Utf8
  );
  return decrypted === candidatePhone;
};

userSchema.methods.getDecryptedName = function () {
  return crypto.AES.decrypt(this.name, process.env.ENCRYPTION_KEY).toString(crypto.enc.Utf8);
};

userSchema.methods.getDecryptedPhone = function () {
  return crypto.AES.decrypt(this.phone, process.env.ENCRYPTION_KEY).toString(crypto.enc.Utf8);
};

userSchema.methods.addPenalty = async function () {
  this.penaltyCount += 1;
  if (this.penaltyCount >= 3) {
    this.isBanned = true;
  }
  await this.save();
};

const User = mongoose.model('User', userSchema);

module.exports = User;
