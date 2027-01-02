import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const MIN_PASSWORD_LENGTH = 8;

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

const userPayload = (user, includeToken = false) => {
  const data = {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    role: user.role,
  };
  if (includeToken) data.token = generateToken(user._id);
  return data;
};

const isNonEmptyString = (val) => typeof val === 'string' && val.trim().length > 0;

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;

    if (!isNonEmptyString(name) || !isNonEmptyString(email) || typeof password !== 'string') {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({ success: false, message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      phone: typeof phone === 'string' ? phone.trim() : undefined,
      address: typeof address === 'string' ? address.trim() : undefined,
    });

    return res.status(201).json({ success: true, data: userPayload(user, true) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }
    console.error('Register error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to create account right now.' });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!isNonEmptyString(email) || typeof password !== 'string' || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (user && (await user.matchPassword(password))) {
      return res.json({ success: true, data: userPayload(user, true) });
    }
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to sign in right now.' });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.json({ success: true, data: userPayload(user) });
  } catch (error) {
    console.error('Profile fetch error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load profile.' });
  }
};

export const verifyPassword = async (req, res) => {
  try {
    if (typeof req.body.password !== 'string' || !req.body.password) {
      return res.status(400).json({ success: false, message: 'Password is required.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const isMatch = await user.matchPassword(req.body.password);
    if (isMatch) {
      return res.json({ success: true });
    }
    return res.status(401).json({ success: false, message: 'Incorrect password.' });
  } catch (error) {
    console.error('Verify password error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to verify password.' });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (typeof req.body.name === 'string' && req.body.name.trim()) {
      user.name = req.body.name.trim();
    }
    if (typeof req.body.phone === 'string') {
      user.phone = req.body.phone.trim();
    }
    if (typeof req.body.address === 'string') {
      user.address = req.body.address.trim();
    }

    if (req.body.password !== undefined && req.body.password !== '') {
      if (typeof req.body.password !== 'string' || req.body.password.length < MIN_PASSWORD_LENGTH) {
        return res.status(400).json({ success: false, message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` });
      }
      if (typeof req.body.currentPassword !== 'string' || !req.body.currentPassword) {
        return res.status(400).json({ success: false, message: 'Current password is required to change your password.' });
      }
      const isMatch = await user.matchPassword(req.body.currentPassword);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
      }
      user.password = req.body.password;
    }

    const updatedUser = await user.save();
    return res.json({ success: true, data: userPayload(updatedUser, true) });
  } catch (error) {
    console.error('Profile update error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to update profile.' });
  }
};
