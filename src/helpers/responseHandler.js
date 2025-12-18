const successResponse = (res, message, data, statusCode = 200) => {
    return res.status(statusCode).json({
        statusCode: statusCode,
        success: true,
        message,
        data
    });
};

const serverErrorResponse = (res, message, error = null, statusCode = 500) => {
    const response = { success: false, message, error };
    return res.status(statusCode).json(response);
};
  
const clientErrorResponse = (res, statusCode, customMessage = null) => {
    let message;
    switch (statusCode) {
    case 400:
        message = 'Bad Request: The request payload or argument is invalid.';
        break;
    case 401:
        message = "Unauthorized: The client's credentials are incorrect or missing.";
        break;
    case 403:
        message = "Token Expired. Please log in again.";
        break;
    default:
        message = 'Client error occurred.';
    }
    if (customMessage) {
        message = customMessage;
    }
    return res.status(statusCode).json({
        success: false,
        message,
    });
};
  
  
module.exports = { successResponse, serverErrorResponse, clientErrorResponse };
