// Protects routes that need login.
// The app must send the header:  Authorization: Bearer <token>
// If the token is valid, we save the student's id in req.studentId and continue.
// Otherwise we stop with 401 { "message": "Unauthorized" }.

const jwt = require('jsonwebtoken');

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');

  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    // verify() checks the signature AND the expiry date (7 days)
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.studentId = payload.id;
    next();
  } catch {
    // wrong signature, changed token or expired token
    return res.status(401).json({ message: 'Unauthorized' });
  }
}

module.exports = auth;
