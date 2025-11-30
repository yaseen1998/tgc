const { Prisma } = require('@prisma/client');

function errorHandler(err, req, res, next) {
  // Default
  let status = err.status || 500;
  let code = err.code || undefined;
  let message = err.message || 'Internal Server Error';

  // Map Prisma known errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    code = err.code;
    switch (err.code) {
      case 'P2025':
        status = 404;
        message = 'Resource not found';
        break;
      case 'P2002':
        status = 409;
        message = 'Unique constraint failed';
        break;
      case 'P2003':
        status = 409;
        message = 'Foreign key constraint failed';
        break;
      case 'P2000':
        status = 400;
        message = 'Invalid value provided';
        break;
      default:
        status = status < 500 ? status : 400;
        message = message || 'Request could not be processed';
    }
  }

  // Clean response
  res.status(status).json({ success: false, message, ...(code ? { code } : {}) });
}

module.exports = errorHandler;
