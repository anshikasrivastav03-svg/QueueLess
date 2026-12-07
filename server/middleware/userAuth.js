
const jwt = require('jsonwebtoken');

const userAuth = (req, res, next) => {
  try {
    const token = req.cookies.userToken;

    if (!token) {
      return res.status(401).json({
        message: 'Access denied. Please login first.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== 'user') {
      return res.status(403).json({
        message: 'Customer access required.'
      });
    }

    req.user = decoded;
    next();

  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired session. Please login again.'
    });
  }
};

module.exports = userAuth;
