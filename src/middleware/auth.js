const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const { clientErrorResponse } = require('../helpers/responseHandler');

dotenv.config();

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return clientErrorResponse(res, 401, 'Authorization token missing');
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { userId: decoded.userId, email: decoded.email };
    return next();
  } catch (err) {
    return clientErrorResponse(res, 401, 'Invalid or expired token');
  }
};

module.exports = authMiddleware;
