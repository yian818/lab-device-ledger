const { Response, AppError } = require('../utils/response');
const Logger = require('../utils/logger');
const OperationLog = require('../utils/operationLog');
const { HTTP_CODES, ERROR_LEVELS, ERROR_MESSAGES, BUSINESS_ERROR_CODES } = require('../constants');

class ErrorHandler {
  static handleNotFound(req, res, next) {
    Logger.warn('请求的路由不存在', {
      method: req.method,
      path: req.path,
      ip: req.ip
    });
    
    res.status(HTTP_CODES.NOT_FOUND).json(Response.notFound('请求的接口不存在'));
  }

  static handleError(err, req, res, next) {
    const errorContext = {
      method: req.method,
      path: req.path,
      ip: req.ip,
      headers: {
        'content-type': req.headers['content-type'],
        'user-agent': req.headers['user-agent']
      },
      timestamp: new Date().toISOString()
    };

    if (err instanceof AppError) {
      if (err.isOperational) {
        Logger.warn('业务错误', {
          ...errorContext,
          error: {
            message: err.message,
            httpCode: err.httpCode,
            businessCode: err.businessCode
          }
        });
      } else {
        Logger.error('系统错误', {
          ...errorContext,
          error: {
            message: err.message,
            stack: err.stack,
            httpCode: err.httpCode,
            businessCode: err.businessCode
          }
        });
      }

      res.status(err.httpCode).json({
        code: err.httpCode,
        businessCode: err.businessCode || 0,
        message: err.message,
        data: null,
        timestamp: err.timestamp
      });

      return;
    }

    if (err.name === 'ValidationError') {
      const errors = err.details ? err.details.map(d => ({
        field: d.path.join('.'),
        message: d.message
      })) : [{ message: err.message }];

      Logger.warn('参数校验错误', {
        ...errorContext,
        errors
      });

      res.status(HTTP_CODES.BAD_REQUEST).json(Response.validationError(errors));
      return;
    }

    if (err.name === 'SyntaxError' && err.message.includes('JSON')) {
      Logger.warn('JSON解析错误', {
        ...errorContext,
        error: err.message
      });

      res.status(HTTP_CODES.BAD_REQUEST).json(Response.error(
        '请求体格式错误，请检查JSON格式',
        HTTP_CODES.BAD_REQUEST,
        BUSINESS_ERROR_CODES.PARAMETER_FORMAT_ERROR
      ));
      return;
    }

    if (err.type === 'entity.too.large') {
      Logger.warn('请求体过大', {
        ...errorContext,
        error: err.message
      });

      res.status(HTTP_CODES.BAD_REQUEST).json(Response.error(
        '请求体过大',
        HTTP_CODES.BAD_REQUEST
      ));
      return;
    }

    Logger.error('未捕获的错误', {
      ...errorContext,
      error: {
        message: err.message,
        stack: err.stack,
        name: err.name
      }
    });

    res.status(HTTP_CODES.SERVER_ERROR).json(Response.serverError());
  }

  static setupUnhandledRejection() {
    process.on('unhandledRejection', (reason, promise) => {
      Logger.error('未处理的Promise拒绝', {
        reason: reason?.message || reason,
        stack: reason?.stack
      });
    });
  }

  static setupUncaughtException() {
    process.on('uncaughtException', (err) => {
      Logger.error('未捕获的异常', {
        message: err.message,
        stack: err.stack
      });

      setTimeout(() => {
        process.exit(1);
      }, 100);
    });
  }

  static setupSignalHandlers(server) {
    process.on('SIGTERM', () => {
      Logger.info('收到SIGTERM信号，准备关闭服务器');
      if (server) {
        server.close(() => {
          Logger.info('服务器已关闭');
          process.exit(0);
        });
      } else {
        process.exit(0);
      }
    });

    process.on('SIGINT', () => {
      Logger.info('收到SIGINT信号，准备关闭服务器');
      if (server) {
        server.close(() => {
          Logger.info('服务器已关闭');
          process.exit(0);
        });
      } else {
        process.exit(0);
      }
    });
  }
}

class AsyncHandler {
  static wrap(fn) {
    return (req, res, next) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  }

  static wrapAll(controller) {
    const wrapped = {};
    for (const [key, fn] of Object.entries(controller)) {
      if (typeof fn === 'function') {
        wrapped[key] = this.wrap(fn);
      }
    }
    return wrapped;
  }
}

module.exports = {
  ErrorHandler,
  AsyncHandler
};
