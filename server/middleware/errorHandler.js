/**
 * Express 5 centralized async error handler.
 * Express 5 natively forwards rejected async route promises here without manual try/catch.
 */
export function errorHandler(err, _req, res, _next) {
  if (err?.code === 11000) {
    return res.status(409).json({
      error: 'Duplicate record conflict (E11000)',
      code: 'E11000'
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      error: `Invalid identifier format for field "${err.path || 'id'}"`
    });
  }

  if (err?.name === 'ValidationError') {
    return res.status(400).json({
      error: err.message
    });
  }

  if (err?.name === 'ZodError') {
    return res.status(400).json({
      error: 'Input schema validation failed',
      issues: err.issues
    });
  }

  const status = err?.status || err?.statusCode || 500;
  return res.status(status).json({
    error: status >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err?.message || 'Internal server error'
  });
}
