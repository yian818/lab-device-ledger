const DeviceService = require('../services/deviceService');
const { Response, AppError } = require('../utils/response');
const Logger = require('../utils/logger');
const { HTTP_CODES, BUSINESS_ERROR_CODES } = require('../constants');

class DeviceController {
  static async createDevice(req, res) {
    try {
      const result = await DeviceService.createDevice(req.body);
      
      if (result.success) {
        return res.status(HTTP_CODES.CREATED).json(
          Response.created(result.data, result.message)
        );
      }
      
      if (result.businessCode === BUSINESS_ERROR_CODES.DEVICE_DUPLICATE_SUBMIT) {
        return res.status(HTTP_CODES.CONFLICT).json(
          Response.duplicate(result.message)
        );
      }
      
      return res.status(HTTP_CODES.BAD_REQUEST).json(
        Response.error(result.message, HTTP_CODES.BAD_REQUEST, result.businessCode)
      );
    } catch (error) {
      Logger.error('创建设备接口异常', {
        message: error.message,
        stack: error.stack
      });
      
      if (error instanceof AppError) {
        return res.status(error.httpCode).json({
          code: error.httpCode,
          businessCode: error.businessCode || 0,
          message: error.message,
          data: null,
          timestamp: error.timestamp
        });
      }
      
      return res.status(HTTP_CODES.SERVER_ERROR).json(Response.serverError());
    }
  }

  static async getDeviceById(req, res) {
    try {
      const { id } = req.params;
      const result = await DeviceService.getDeviceById(id);
      
      if (result.success) {
        const response = Response.success(result.data, result.message);
        if (result.fromCache) {
          response.fromCache = true;
        }
        return res.status(HTTP_CODES.SUCCESS).json(response);
      }
      
      if (result.code === 404 || result.businessCode === BUSINESS_ERROR_CODES.DEVICE_NOT_FOUND) {
        return res.status(HTTP_CODES.NOT_FOUND).json(Response.notFound(result.message));
      }
      
      return res.status(HTTP_CODES.BAD_REQUEST).json(
        Response.error(result.message, HTTP_CODES.BAD_REQUEST, result.businessCode)
      );
    } catch (error) {
      Logger.error('查询设备接口异常', {
        message: error.message,
        stack: error.stack
      });
      
      if (error instanceof AppError) {
        return res.status(error.httpCode).json({
          code: error.httpCode,
          businessCode: error.businessCode || 0,
          message: error.message,
          data: null,
          timestamp: error.timestamp
        });
      }
      
      return res.status(HTTP_CODES.SERVER_ERROR).json(Response.serverError());
    }
  }

  static async getDeviceList(req, res) {
    try {
      const filters = {};
      
      if (req.query.status !== undefined && req.query.status !== '') {
        filters.status = req.query.status;
      }
      
      if (req.query.deviceType !== undefined && req.query.deviceType !== '') {
        filters.deviceType = req.query.deviceType;
      }
      
      if (req.query.deviceName !== undefined && req.query.deviceName !== '') {
        filters.deviceName = req.query.deviceName;
      }
      
      const result = await DeviceService.getDeviceList(filters);
      
      if (result.success) {
        const response = Response.success(result.data, result.message);
        if (result.fromCache) {
          response.fromCache = true;
        }
        return res.status(HTTP_CODES.SUCCESS).json(response);
      }
      
      return res.status(HTTP_CODES.BAD_REQUEST).json(
        Response.error(result.message, HTTP_CODES.BAD_REQUEST)
      );
    } catch (error) {
      Logger.error('查询设备列表接口异常', {
        message: error.message,
        stack: error.stack
      });
      
      if (error instanceof AppError) {
        return res.status(error.httpCode).json({
          code: error.httpCode,
          businessCode: error.businessCode || 0,
          message: error.message,
          data: null,
          timestamp: error.timestamp
        });
      }
      
      return res.status(HTTP_CODES.SERVER_ERROR).json(Response.serverError());
    }
  }

  static async getIdleDevices(req, res) {
    try {
      const result = await DeviceService.getIdleDevices();
      
      if (result.success) {
        return res.status(HTTP_CODES.SUCCESS).json(
          Response.success(result.data, result.message)
        );
      }
      
      return res.status(HTTP_CODES.BAD_REQUEST).json(
        Response.error(result.message, HTTP_CODES.BAD_REQUEST)
      );
    } catch (error) {
      Logger.error('查询闲置设备接口异常', {
        message: error.message,
        stack: error.stack
      });
      
      if (error instanceof AppError) {
        return res.status(error.httpCode).json({
          code: error.httpCode,
          businessCode: error.businessCode || 0,
          message: error.message,
          data: null,
          timestamp: error.timestamp
        });
      }
      
      return res.status(HTTP_CODES.SERVER_ERROR).json(Response.serverError());
    }
  }

  static async updateDevice(req, res) {
    try {
      const { id } = req.params;
      const result = await DeviceService.updateDevice(id, req.body);
      
      if (result.success) {
        return res.status(HTTP_CODES.SUCCESS).json(
          Response.success(result.data, result.message)
        );
      }
      
      if (result.code === 404 || result.businessCode === BUSINESS_ERROR_CODES.DEVICE_NOT_FOUND) {
        return res.status(HTTP_CODES.NOT_FOUND).json(Response.notFound(result.message));
      }
      
      return res.status(HTTP_CODES.BAD_REQUEST).json(
        Response.error(result.message, HTTP_CODES.BAD_REQUEST, result.businessCode)
      );
    } catch (error) {
      Logger.error('更新设备接口异常', {
        message: error.message,
        stack: error.stack
      });
      
      if (error instanceof AppError) {
        return res.status(error.httpCode).json({
          code: error.httpCode,
          businessCode: error.businessCode || 0,
          message: error.message,
          data: null,
          timestamp: error.timestamp
        });
      }
      
      return res.status(HTTP_CODES.SERVER_ERROR).json(Response.serverError());
    }
  }

  static async deleteDevice(req, res) {
    try {
      const { id } = req.params;
      const result = await DeviceService.deleteDevice(id);
      
      if (result.success) {
        return res.status(HTTP_CODES.SUCCESS).json(
          Response.success(null, result.message)
        );
      }
      
      if (result.code === 404 || result.businessCode === BUSINESS_ERROR_CODES.DEVICE_NOT_FOUND) {
        return res.status(HTTP_CODES.NOT_FOUND).json(Response.notFound(result.message));
      }
      
      return res.status(HTTP_CODES.BAD_REQUEST).json(
        Response.error(result.message, HTTP_CODES.BAD_REQUEST)
      );
    } catch (error) {
      Logger.error('删除设备接口异常', {
        message: error.message,
        stack: error.stack
      });
      
      if (error instanceof AppError) {
        return res.status(error.httpCode).json({
          code: error.httpCode,
          businessCode: error.businessCode || 0,
          message: error.message,
          data: null,
          timestamp: error.timestamp
        });
      }
      
      return res.status(HTTP_CODES.SERVER_ERROR).json(Response.serverError());
    }
  }

  static async getStatistics(req, res) {
    try {
      const result = await DeviceService.getStatistics();
      
      if (result.success) {
        const response = Response.success(result.data, result.message);
        if (result.fromCache) {
          response.fromCache = true;
        }
        return res.status(HTTP_CODES.SUCCESS).json(response);
      }
      
      return res.status(HTTP_CODES.BAD_REQUEST).json(
        Response.error(result.message, HTTP_CODES.BAD_REQUEST)
      );
    } catch (error) {
      Logger.error('查询统计信息接口异常', {
        message: error.message,
        stack: error.stack
      });
      
      if (error instanceof AppError) {
        return res.status(error.httpCode).json({
          code: error.httpCode,
          businessCode: error.businessCode || 0,
          message: error.message,
          data: null,
          timestamp: error.timestamp
        });
      }
      
      return res.status(HTTP_CODES.SERVER_ERROR).json(Response.serverError());
    }
  }
}

module.exports = DeviceController;
