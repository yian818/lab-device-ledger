const Device = require('../models/Device');
const Logger = require('../utils/logger');

class DeviceService {
  static async createDevice(deviceData) {
    try {
      Logger.info('开始创建设备', { deviceName: deviceData.deviceName });
      
      const device = await Device.create(deviceData);
      
      Logger.info('设备创建成功', { id: device.id, deviceName: device.deviceName });
      
      return {
        success: true,
        data: device,
        message: '设备入库成功'
      };
    } catch (error) {
      Logger.error('设备创建失败', error.message);
      
      return {
        success: false,
        message: '设备入库失败',
        error: error.message
      };
    }
  }

  static async getDeviceById(id) {
    try {
      Logger.info('查询设备详情', { id });
      
      const device = await Device.findById(id);
      
      if (!device) {
        Logger.warn('设备不存在', { id });
        return {
          success: false,
          message: '设备不存在',
          code: 404
        };
      }
      
      Logger.info('设备查询成功', { id, deviceName: device.deviceName });
      
      return {
        success: true,
        data: device,
        message: '查询成功'
      };
    } catch (error) {
      Logger.error('查询设备失败', error.message);
      
      return {
        success: false,
        message: '查询设备失败',
        error: error.message
      };
    }
  }

  static async getDeviceList(filters = {}) {
    try {
      Logger.info('查询设备列表', { filters });
      
      const devices = await Device.findAll(filters);
      const total = await Device.count(filters);
      
      Logger.info('设备列表查询成功', { count: devices.length });
      
      return {
        success: true,
        data: {
          list: devices,
          total,
          filters
        },
        message: '查询成功'
      };
    } catch (error) {
      Logger.error('查询设备列表失败', error.message);
      
      return {
        success: false,
        message: '查询设备列表失败',
        error: error.message
      };
    }
  }

  static async getIdleDevices() {
    try {
      Logger.info('查询闲置设备列表');
      
      const devices = await Device.findIdle();
      const total = await Device.count({ status: 'idle' });
      
      Logger.info('闲置设备列表查询成功', { count: devices.length });
      
      return {
        success: true,
        data: {
          list: devices,
          total
        },
        message: '查询成功'
      };
    } catch (error) {
      Logger.error('查询闲置设备失败', error.message);
      
      return {
        success: false,
        message: '查询闲置设备失败',
        error: error.message
      };
    }
  }

  static async updateDevice(id, updateData) {
    try {
      Logger.info('开始更新设备', { id, updateData });
      
      const existingDevice = await Device.findById(id);
      
      if (!existingDevice) {
        Logger.warn('设备不存在，无法更新', { id });
        return {
          success: false,
          message: '设备不存在',
          code: 404
        };
      }
      
      const updatedDevice = await Device.update(id, updateData);
      
      Logger.info('设备更新成功', { id, deviceName: updatedDevice.deviceName });
      
      return {
        success: true,
        data: updatedDevice,
        message: '设备信息更新成功'
      };
    } catch (error) {
      Logger.error('更新设备失败', error.message);
      
      return {
        success: false,
        message: '更新设备失败',
        error: error.message
      };
    }
  }

  static async deleteDevice(id) {
    try {
      Logger.info('开始删除设备', { id });
      
      const existingDevice = await Device.findById(id);
      
      if (!existingDevice) {
        Logger.warn('设备不存在，无法删除', { id });
        return {
          success: false,
          message: '设备不存在',
          code: 404
        };
      }
      
      const deleted = await Device.delete(id);
      
      if (deleted) {
        Logger.info('设备删除成功', { id, deviceName: existingDevice.deviceName });
        return {
          success: true,
          message: '设备删除成功'
        };
      } else {
        Logger.error('设备删除失败', { id });
        return {
          success: false,
          message: '设备删除失败'
        };
      }
    } catch (error) {
      Logger.error('删除设备失败', error.message);
      
      return {
        success: false,
        message: '删除设备失败',
        error: error.message
      };
    }
  }

  static async getStatistics() {
    try {
      Logger.info('查询设备统计信息');
      
      const total = await Device.count();
      const active = await Device.count({ status: 'active' });
      const idle = await Device.count({ status: 'idle' });
      const maintenance = await Device.count({ status: 'maintenance' });
      const scrapped = await Device.count({ status: 'scrapped' });
      
      Logger.info('设备统计信息查询成功');
      
      return {
        success: true,
        data: {
          total,
          status: {
            active,
            idle,
            maintenance,
            scrapped
          }
        },
        message: '查询成功'
      };
    } catch (error) {
      Logger.error('查询统计信息失败', error.message);
      
      return {
        success: false,
        message: '查询统计信息失败',
        error: error.message
      };
    }
  }
}

module.exports = DeviceService;
