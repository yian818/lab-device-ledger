const moment = require('moment');

const LOG_LEVELS = {
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR',
  DEBUG: 'DEBUG'
};

class Logger {
  static format(level, message, data = null) {
    const timestamp = moment().format('YYYY-MM-DD HH:mm:ss');
    const logEntry = {
      timestamp,
      level,
      message,
      data
    };
    return JSON.stringify(logEntry);
  }

  static info(message, data = null) {
    const logStr = this.format(LOG_LEVELS.INFO, message, data);
    console.log(logStr);
  }

  static warn(message, data = null) {
    const logStr = this.format(LOG_LEVELS.WARN, message, data);
    console.warn(logStr);
  }

  static error(message, data = null) {
    const logStr = this.format(LOG_LEVELS.ERROR, message, data);
    console.error(logStr);
  }

  static debug(message, data = null) {
    if (process.env.NODE_ENV !== 'production') {
      const logStr = this.format(LOG_LEVELS.DEBUG, message, data);
      console.log(logStr);
    }
  }
}

module.exports = Logger;
