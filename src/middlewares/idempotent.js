const crypto = require('crypto');
const { IDEMPOTENT_CONFIG, BUSINESS_ERROR_CODES, ERROR_MESSAGES } = require('../constants');
const Logger = require('../utils/logger');

class IdempotentStore {
  constructor() {
    this.pendingRequests = new Map();
    this.completedRequests = new Map();
    this.cleanupTimer = null;
    this.startCleanup();
  }

  startCleanup() {
    this.cleanupTimer = setInterval(() => {
      this.cleanupExpired();
    }, IDEMPOTENT_CONFIG.CLEANUP_INTERVAL);
  }

  cleanupExpired() {
    const now = Date.now();
    
    for (const [key, value] of this.pendingRequests) {
      if (now - value.timestamp > IDEMPOTENT_CONFIG.TOKEN_TTL) {
        this.pendingRequests.delete(key);
      }
    }
    
    for (const [key, value] of this.completedRequests) {
      if (now - value.timestamp > IDEMPOTENT_CONFIG.TOKEN_TTL) {
        this.completedRequests.delete(key);
      }
    }
    
    Logger.debug('幂等缓存清理完成', { 
      pending: this.pendingRequests.size, 
      completed: this.completedRequests.size 
    });
  }

  generateFingerprint(data, keys) {
    const fingerprintData = {};
    for (const key of keys) {
      if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
        fingerprintData[key] = data[key];
      }
    }
    
    const fingerprintString = JSON.stringify(fingerprintData, Object.keys(fingerprintData).sort());
    return crypto.createHash('sha256').update(fingerprintString).digest('hex');
  }

  checkPending(fingerprint) {
    return this.pendingRequests.has(fingerprint);
  }

  setPending(fingerprint, requestInfo = {}) {
    if (this.pendingRequests.size >= IDEMPOTENT_CONFIG.MAX_PENDING_REQUESTS) {
      Logger.warn('幂等待处理队列已满，清理最早的请求');
      const oldestKey = this.pendingRequests.keys().next().value;
      if (oldestKey) {
        this.pendingRequests.delete(oldestKey);
      }
    }
    
    this.pendingRequests.set(fingerprint, {
      timestamp: Date.now(),
      requestInfo
    });
  }

  removePending(fingerprint) {
    this.pendingRequests.delete(fingerprint);
  }

  checkCompleted(fingerprint) {
    const result = this.completedRequests.get(fingerprint);
    if (!result) {
      return null;
    }
    
    if (Date.now() - result.timestamp > IDEMPOTENT_CONFIG.TOKEN_TTL) {
      this.completedRequests.delete(fingerprint);
      return null;
    }
    
    return result;
  }

  setCompleted(fingerprint, response, requestInfo = {}) {
    this.completedRequests.set(fingerprint, {
      timestamp: Date.now(),
      response,
      requestInfo
    });
    
    this.removePending(fingerprint);
  }

  clear() {
    this.pendingRequests.clear();
    this.completedRequests.clear();
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }
}

const idempotentStore = new IdempotentStore();

class IdempotentMiddleware {
  static DEVICE_FINGERPRINT_KEYS = [
    'deviceName',
    'deviceType',
    'deviceModel',
    'serialNumber',
    'manufacturer',
    'purchaseDate',
    'purchasePrice'
  ];

  static generateDeviceFingerprint(deviceData) {
    return idempotentStore.generateFingerprint(deviceData, this.DEVICE_FINGERPRINT_KEYS);
  }

  static checkDuplicateSubmit(deviceData) {
    const fingerprint = this.generateDeviceFingerprint(deviceData);
    
    if (idempotentStore.checkPending(fingerprint)) {
      return {
        isDuplicate: true,
        fingerprint,
        status: 'pending',
        message: '请求正在处理中，请勿重复提交'
      };
    }
    
    const completed = idempotentStore.checkCompleted(fingerprint);
    if (completed) {
      return {
        isDuplicate: true,
        fingerprint,
        status: 'completed',
        response: completed.response,
        message: '该设备数据已存在，请勿重复提交'
      };
    }
    
    return {
      isDuplicate: false,
      fingerprint
    };
  }

  static markPending(deviceData) {
    const fingerprint = this.generateDeviceFingerprint(deviceData);
    idempotentStore.setPending(fingerprint, { 
      deviceName: deviceData.deviceName,
      deviceType: deviceData.deviceType
    });
    return fingerprint;
  }

  static markCompleted(deviceData, response) {
    const fingerprint = this.generateDeviceFingerprint(deviceData);
    idempotentStore.setCompleted(fingerprint, response, {
      deviceName: deviceData.deviceName,
      deviceType: deviceData.deviceType
    });
    return fingerprint;
  }

  static markFailed(deviceData) {
    const fingerprint = this.generateDeviceFingerprint(deviceData);
    idempotentStore.removePending(fingerprint);
    return fingerprint;
  }

  static idempotentCheck(req, res, next) {
    const idempotencyKey = req.headers['idempotency-key'] || req.headers['x-idempotency-key'];
    
    if (req.method !== 'POST' && req.method !== 'PUT') {
      return next();
    }
    
    if (req.method === 'POST' && req.path.includes('/devices')) {
      const deviceData = req.body;
      
      const checkResult = IdempotentMiddleware.checkDuplicateSubmit(deviceData);
      
      if (checkResult.isDuplicate) {
        Logger.warn('幂等校验拦截重复提交', {
          fingerprint: checkResult.fingerprint,
          status: checkResult.status,
          deviceName: deviceData.deviceName
        });
        
        if (checkResult.status === 'completed' && checkResult.response) {
          return res.status(200).json(checkResult.response);
        }
        
        return res.status(409).json({
          code: BUSINESS_ERROR_CODES.DEVICE_DUPLICATE_SUBMIT,
          message: checkResult.message,
          data: null,
          timestamp: new Date().toISOString()
        });
      }
      
      IdempotentMiddleware.markPending(deviceData);
      
      const originalJson = res.json.bind(res);
      res.json = function(body) {
        if (res.statusCode === 200 || res.statusCode === 201) {
          IdempotentMiddleware.markCompleted(deviceData, body);
        } else {
          IdempotentMiddleware.markFailed(deviceData);
        }
        return originalJson(body);
      };
      
      next();
    } else {
      next();
    }
  }
}

module.exports = {
  IdempotentMiddleware,
  idempotentStore
};
