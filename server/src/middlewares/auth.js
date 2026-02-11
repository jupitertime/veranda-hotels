'use strict';
const jwt = require('jsonwebtoken');

function optionalAuth(req, res, next) {
  try {
    const header = req.headers?.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return next();
    const secret = process.env.ACCESS_TOKEN_SECRET || process.env.JWT_SECRET || 'secret';
    const payload = jwt.verify(token, secret);
    const user = payload?.user || payload;
    if (user && user.id) {
      res.locals.user = { id: user.id, role: user.role || 'client' };
    }
    return next();
  } catch {
    return next();
  }
}

function requireAuth(req, res, next) {
  try {
    // Логирование для отладки
    console.log('\n=== REQUIRE AUTH MIDDLEWARE ===');
    console.log('URL:', req.url);
    console.log('Has res.locals.user:', !!res.locals?.user?.id);

    if (res.locals?.user?.id) {
      console.log('User already authenticated, proceeding');
      return next();
    }

    const header = req.headers?.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    console.log('Authorization header present:', !!header);
    console.log('Token extracted:', !!token);

    if (!token) {
      console.log('ERROR: No token provided');
      return res
        .status(401)
        .json({ statusCode: 401, message: 'Unauthorized', data: null, error: null });
    }

    const secret = process.env.ACCESS_TOKEN_SECRET || process.env.JWT_SECRET || 'secret';
    const payload = jwt.verify(token, secret);
    const user = payload?.user || payload;

    console.log('Token verified, user:', user?.id);

    if (!user || !user.id) {
      console.log('ERROR: No user in token payload');
      return res
        .status(401)
        .json({ statusCode: 401, message: 'Unauthorized', data: null, error: null });
    }

    res.locals.user = { id: user.id, role: user.role || 'client' };
    console.log('User set in res.locals, proceeding');
    return next();
  } catch (error) {
    console.log('ERROR in requireAuth:', error.message);
    return res
      .status(401)
      .json({
        statusCode: 401,
        message: 'Unauthorized',
        data: null,
        error: error.message,
      });
  }
}

module.exports = { optionalAuth, requireAuth };
