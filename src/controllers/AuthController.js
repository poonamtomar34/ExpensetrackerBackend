const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const User = require('../models/UserDetails');
const Credential = require('../models/UserCredential');
const { successResponse, serverErrorResponse, clientErrorResponse } = require('../helpers/responseHandler');

dotenv.config();

const generateToken = (payload) => {
  const secret = process.env.JWT_SECRET;
  const expiresIn = '7d';
  return jwt.sign(payload, secret, { expiresIn });
};

const AuthController = {
  register: async (req, res) => {
    const { firstName, lastName, email, password } = req.body;
    console.log(req.body);
    if (!email || !password) {
      return clientErrorResponse(res, 400, 'Missing required fields');
    }

    try {
      const existing = await Credential.findOne({ email: email.toLowerCase().trim() });
      if (existing) return clientErrorResponse(res, 400, 'Email already registered');
      const user = await User.create({ firstName, lastName, email: email.toLowerCase().trim() });

      const credential = new Credential({ email: email.toLowerCase().trim() });
      await credential.setPassword(password);
      credential.userId = user._id;
      await credential.save();

      const token = generateToken({ userId: user._id.toString(), email: user.email });

      return successResponse(res, 'User registered successfully', { user, token }, 201);
    } catch (error) {
      return serverErrorResponse(res, 'Internal server error', error.message, 500);
    }
  },

  login: async (req, res) => {
    console.log('Login request received');
    const { email, password } = req.body;
    if (!email || !password) return clientErrorResponse(res, 400, 'Email and password are required');

    try {
      const credential = await Credential.findOne({ email: email.toLowerCase().trim() });
      if (!credential) return clientErrorResponse(res, 401, 'Invalid credentials');

      const valid = await credential.validatePassword(password);
      if (!valid) return clientErrorResponse(res, 401, 'Invalid credentials');
      const user = credential.userId ? await User.findById(credential.userId) : null;

      const token = generateToken({ userId: credential.userId?.toString() || '', email: credential.email });
      return successResponse(res, 'Login successful', { user, token }, 200);
    } catch (error) {
      return serverErrorResponse(res, 'Internal server error', error.message, 500);
    }
  }
};

module.exports = AuthController;
