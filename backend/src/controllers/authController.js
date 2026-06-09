/**
 * POST /api/auth/login
 * Validates admin credentials against .env values.
 * Returns 200 on success, 401 on failure.
 * No JWT — MVP uses Basic auth on subsequent requests.
 */
async function login(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const valid =
    username === process.env.ADMIN_USERNAME &&
    password === process.env.ADMIN_PASSWORD;

  if (!valid) {
    // Deliberate 400ms delay to slow brute-force
    await new Promise((r) => setTimeout(r, 400));
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  res.json({ success: true });
}

module.exports = { login };
