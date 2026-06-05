// Hardcoded admin auth check via .env credentials
// Compared against Authorization header: Basic base64(username:password)
function requireAdmin(req, res, next) {
  const authHeader = req.headers['authorization'] || '';
  const base64 = authHeader.replace(/^Basic\s+/i, '');

  let valid = false;
  try {
    const decoded = Buffer.from(base64, 'base64').toString('utf8');
    const [username, password] = decoded.split(':');
    valid =
      username === process.env.ADMIN_USERNAME &&
      password === process.env.ADMIN_PASSWORD;
  } catch {
    valid = false;
  }

  if (!valid) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }

  next();
}

module.exports = requireAdmin;
