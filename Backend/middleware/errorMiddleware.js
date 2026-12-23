
const notFound = (req, res, next) => {
    const error = new Error(`Route not found: ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
};

const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || "Internal server error";

    // Handle invalid JSON sent in request body
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        statusCode = 400;
        message = "Invalid JSON format";
    }

    // Hide internal server errors from clients
    if (statusCode >= 500) {
        message = "Internal server error";
    }

    console.error("API Error:", err);

    res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = { notFound, errorHandler };
