// One place that handles every error in the app.
// Express knows this is an error handler because it has 4 parameters (err, req, res, next).
// The client always gets { "message": "..." } and never a stack trace.

function errorHandler(err, req, res, next) {
  // Body is not valid JSON (e.g. a missing quote in the request)
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }

  // PostgreSQL "unique violation" (code 23505): the email already exists.
  // Our controllers check this first; this is a safety net if two requests
  // with the same email arrive at the same moment.
  if (err.code === '23505') {
    return res.status(409).json({ message: 'Email already registered' });
  }

  // Errors we created ourselves with a status code (e.g. 404, 409)
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }

  // Anything else is a bug or a database problem:
  // log the details on the server, send a simple message to the client.
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
}

module.exports = errorHandler;
