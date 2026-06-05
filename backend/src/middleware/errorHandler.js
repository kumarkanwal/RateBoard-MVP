// Central error handler — catches anything passed to next(err)
function errorHandler(err, _req, res, _next) {
  console.error('[error]', err.message || err);

  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Something went wrong. Please try again.',
  });
}

module.exports = errorHandler;
