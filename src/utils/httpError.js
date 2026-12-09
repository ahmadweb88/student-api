// Small helper to create an error that carries an HTTP status code.
// Example: throw httpError(404, 'Student not found')
// The errorHandler middleware reads err.status and sends { message }.

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

module.exports = httpError;
