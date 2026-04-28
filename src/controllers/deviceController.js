const DeviceService = require('../services/deviceService');
const Response = require('../utils/response');
const Logger = require('../utils/logger');

class DeviceController {
  static async createDevice(req, res) {
    try {
      const result = await DeviceService.createDevice(req.body);
      
      if (result.success) {
        return res.status(201).json(Response.success(result.data, result.message));
      }
      
      return res.status(500).json(Response.error(result.message, 500));
    } catch (error) {
      Logger.error('创建设备接口异常', error.message);
      return res.status(500).json(Response.serverError());
    }
  }

  static async getDeviceById(req, res) {
    try {
      const { id } = req.params;
      const result = await DeviceService.getDeviceById(id);
      
      if (result.success) {
        return res.status(200).json(Response.success(result.data, result.message));
      }
      
      if (result.code === 404) {
        return res.status(404).json(Response.notFound(result.message));
      }
      
      return res.status(500).json(Response.error(result.message, 500));
    } catch (error) {
      Logger.error('查询设备接口异常', error.message);
      return res.status(500).json(Response.serverError());
    }
  }

  static async getDeviceList(req, res) {
    try {
      const filters = {};
      
      if (req.query.status) {
        filters.status = req.query.status;
      }
      
      if (req.query.deviceType) {
        filters.deviceType = req.query.deviceType;
      }
      
      if (req.query.deviceName) {
        filters.deviceName = req.query.deviceName;
      }
      
      const result = await DeviceService.getDeviceList(filters);
      
      if (result.success) {
        return res.status(200).json(Response.success(result.data, result.message));
      }
      
      return res.status(500).json(Response.error(result.message, 500));
    } catch (error) {
      Logger.error('查询设备列表接口异常', error.message);
      return res.status(500).json(Response.serverError());
    }
  }

  static async getIdleDevices(req, res) {
    try {
      const result = await DeviceService.getIdleDevices();
      
      if (result.success) {
        return res.status(200).json(Response.success(result.data, result.message));
      }
      
      return res.status(500).json(Response.error(result.message, 500));
    } catch (error) {
      Logger.error('查询闲置设备接口异常', error.message);
      return res.status(500).json(Response.serverError());
    }
  }

  static async updateDevice(req, res) {
    try {
      const { id } = req.params;
      const result = await DeviceService.updateDevice(id, req.body);
      
      if (result.success) {
        return res.status(200).json(Response.success(result.data, result.message));
      }
      
      if (result.code === 404) {
        return res.status(404).json(Response.notFound(result.message));
      }
      
      return res.status(500).json(Response.error(result.message, 500));
    } catch (error) {
      Logger.error('更新设备接口异常', error.message);
      return res.status(500).json(Response.serverError());
    }
  }

  static async deleteDevice(req, res) {
    try {
      const { id } = req.params;
      const result = await DeviceService.deleteDevice(id);
      
      if (result.success) {
        return res.status(200).json(Response.success(null, result.message));
      }
      
      if (result.code === 404) {
        return res.status(404).json(Response.notFound(result.message));
      }
      
      return res.status(500).json(Response.error(result.message, 500));
    } catch (error) {
      Logger.error('删除设备接口异常', error.message);
      return res.status(500).json(Response.serverError());
    }
  }

  static async getStatistics(req, res) {
    try {
      const result = await DeviceService.getStatistics();
      
      if (result.success) {
        return res.status(200).json(Response.success(result.data, result.message));
      }
      
      return res.status(500).json(Response.error(result.message, 500));
    } catch (error) {
      Logger.error('查询统计信息接口异常', error.message);
      return res.status(500).json(Response.serverError());
    }
  }
}

module.exports = DeviceController;
