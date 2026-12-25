export function errorHandler(error, _req, res, _next) {
  console.error(error);
  if (error.name === 'ValidationError') return res.status(400).json({ message: Object.values(error.errors).map((item) => item.message).join(', ') });
  if (error.code === 11000) return res.status(409).json({ message: 'A record with that value already exists.' });
  if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid record id.' });
  res.status(error.status || 500).json({ message: error.message || 'Something went wrong.' });
}
