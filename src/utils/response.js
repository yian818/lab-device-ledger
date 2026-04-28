const { 
  HTTP_CODES, 
  BUSINESS_ERROR_CODES, 
  ERROR_MESSAGES,
  ERROR_LEVELS 
} = require('../constants');

class Response {
  static success(data = null, message = '操作成功') {
    return {
      code: HTTP_CODES.SUCCESS,
      businessCode: 0,
      message,
      data,
      timestamp: new Date().toISOString()
    };
  }

  static created(data = null, message = '创建成功') {
    return {
      code: HTTP_CODES.CREATED,
      businessCode: 0,
      message,
      data,
      timestamp: new Date().toISOString()
    };
  }

  static error(message = '操作失败', httpCode = HTTP_CODES.BAD_REQUEST, businessCode = null, data = null) {
    return {
      code: httpCode,
      businessCode: businessCode || 0,
      message,
      data,
      timestamp: new Date().toISOString()
    };
  }

  static businessError(businessCode, customMessage = null, data = null) {
    const defaultMessage = ERROR_MESSAGES[businessCode] || '操作失败';
    const message = customMessage || defaultMessage;
    
    let httpCode = HTTP_CODES.BAD_REQUEST;
    if (businessCode >= 50000) {
      httpCode = HTTP_CODES.SERVER_ERROR;
    } else if (businessCode >= 40000) {
      httpCode = HTTP_CODES.SERVER_ERROR;
    } else if (businessCode >= 30000) {
      httpCode = HTTP_CODES.CONFLICT;
    } else if (businessCode === BUSINESS_ERROR_CODES.DEVICE_NOT_FOUND) {
      httpCode = HTTP_CODES.NOT_FOUND;
    }
    
    return {
      code: httpCode,
      businessCode,
      message,
      data,
      timestamp: new Date().toISOString()
    };
  }

  static validationError(errors, message = '参数校验失败') {
    return {
      code: HTTP_CODES.BAD_REQUEST,
      businessCode: BUSINESS_ERROR_CODES.VALIDATION_ERROR,
      message,
      data: { errors },
      timestamp: new Date().toISOString()
    };
  }

  static notFound(message = '资源不存在') {
    return {
      code: HTTP_CODES.NOT_FOUND,
      businessCode: BUSINESS_ERROR_CODES.DEVICE_NOT_FOUND,
      message,
      data: null,
      timestamp: new Date().toISOString()
    };
  }

  static duplicate(message = '重复提交检测') {
    return {
      code: HTTP_CODES.CONFLICT,
      businessCode: BUSINESS_ERROR_CODES.DEVICE_DUPLICATE_SUBMIT,
      message: message || ERROR_MESSAGES[BUSINESS_ERROR_CODES.DEVICE_DUPLICATE_SUBMIT],
      data: null,
      timestamp: new Date().toISOString()
    };
  }

  static serverError(message = '服务器内部错误') {
    return {
      code: HTTP_CODES.SERVER_ERROR,
      businessCode: BUSINESS_ERROR_CODES.SYSTEM_ERROR,
      message,
      data: null,
      timestamp: new Date().toISOString()
    };
  }

  static serviceUnavailable(message = '服务暂时不可用') {
    return {
      code: HTTP_CODES.SERVICE_UNAVAILABLE,
      businessCode: BUSINESS_ERROR_CODES.SERVICE_UNAVAILABLE,
      message,
      data: null,
      timestamp: new Date().toISOString()
    };
  }

  static buildErrorByLevel(errorLevel, message, details = null) {
    switch (errorLevel) {
      case ERROR_LEVELS.CLIENT_ERROR:
        return this.error(message, HTTP_CODES.BAD_REQUEST, null, details);
      case ERROR_LEVELS.BUSINESS_ERROR:
        return this.error(message, HTTP_CODES.CONFLICT, null, details);
      case ERROR_LEVELS.SYSTEM_ERROR:
        return this.serverError(message);
      default:
        return this.error(message);
    }
  }
}

class AppError extends Error {
  constructor(message, httpCode = HTTP_CODES.BAD_REQUEST, businessCode = null, isOperational = true) {
    super(message);
    this.httpCode = httpCode;
    this.businessCode = businessCode;
    this.isOperational = isOperational;
    this.timestamp = new Date().toISOString();
    
    Error.captureStackTrace(this, this.constructor);
  }

  static clientError(message, businessCode = null) {
    return new AppError(message, HTTP_CODES.BAD_REQUEST, businessCode, true);
  }

  static businessError(message, businessCode) {
    return new AppError(message, HTTP_CODES.CONFLICT, businessCode, true);
  }

  static notFound(message = '资源不存在') {
    return new AppError(message, HTTP_CODES.NOT_FOUND, BUSINESS_ERROR_CODES.DEVICE_NOT_FOUND, true);
  }

  static duplicate(message = '重复提交检测') {
    return new AppError(
      message || ERROR_MESSAGES[BUSINESS_ERROR_CODES.DEVICE_DUPLICATE_SUBMIT],
      HTTP_CODES.CONFLICT,
      BUSINESS_ERROR_CODES.DEVICE_DUPLICATE_SUBMIT,
      true
    );
  }

  static systemError(message = '系统内部错误') {
    return new AppError(message, HTTP_CODES.SERVER_ERROR, BUSINESS_ERROR_CODES.SYSTEM_ERROR, false);
  }
}

module.exports = {
  Response,
  AppError
};
