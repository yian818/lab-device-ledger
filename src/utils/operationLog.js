const { OPERATION_TYPE } = require('../constants');
const Logger = require('../utils/logger');
const moment = require('moment');

class OperationLog {
  static log(operationType, resource, details = {}) {
    const logEntry = {
      operationId: this.generateOperationId(),
      operationType,
      resource,
      timestamp: moment().toISOString(),
      details,
      level: 'INFO'
    };
    
    Logger.info(`[${operationType}] ${resource}`, logEntry);
    return logEntry;
  }

  static logCreate(resource, details = {}) {
    return this.log(OPERATION_TYPE.CREATE, resource, details);
  }

  static logRead(resource, details = {}) {
    return this.log(OPERATION_TYPE.READ, resource, details);
  }

  static logUpdate(resource, details = {}) {
    return this.log(OPERATION_TYPE.UPDATE, resource, details);
  }

  static logDelete(resource, details = {}) {
    return this.log(OPERATION_TYPE.DELETE, resource, details);
  }

  static logQuery(resource, details = {}) {
    return this.log(OPERATION_TYPE.QUERY, resource, details);
  }

  static logError(operationType, resource, error, details = {}) {
    const logEntry = {
      operationId: this.generateOperationId(),
      operationType,
      resource,
      timestamp: moment().toISOString(),
      error: {
        message: error.message || error,
        stack: error.stack
      },
      details,
      level: 'ERROR'
    };
    
    Logger.error(`[${operationType}] ${resource} - 操作失败`, logEntry);
    return logEntry;
  }

  static generateOperationId() {
    return `${moment().format('YYYYMMDDHHmmss')}-${Math.random().toString(36).substring(2, 9)}`;
  }
}

module.exports = OperationLog;
