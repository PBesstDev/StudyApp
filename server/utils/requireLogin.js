// Middleware to ensure that a user is logged in before accessing certain routes. 
// If the user is not logged in, it will return a 401 Unauthorized error.

export default function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Please log in' });
  }
  next();
}