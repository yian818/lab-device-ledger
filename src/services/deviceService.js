const Device = require('../models/Device');
const Logger = require('../utils/logger');
const OperationLog = require('../utils/operationLog');
const { OPERATION_TYPE } = require('../constants');

class DeviceService {
  static async createDevice(deviceData) {
    const logContext = {
      action: OPERATION_TYPE.CREATE,
      resource: 'device',
      deviceName: deviceData.deviceName,
      deviceType: deviceData.deviceType
    };
    
    try {
      OperationLog.logCreate('device', { 
        deviceName: deviceData.deviceName,
        deviceType: deviceData.deviceType
      });
      
      const device = await Device.create(deviceData);
      
      OperationLog.logCreate('device', { 
        id: device.id,
        deviceName: device.deviceName,
        status: 'success'
      });
      
      return {
        success: true,
        data: device,
        message: '设备入库成功'
      };
    } catch (error) {
      OperationLog.logError(OPERATION_TYPE.CREATE, 'device', error, logContext);
      
      return {
        success: false,
        message: '设备入库失败',
        error: error.message
      };
    }
  }

  static async getDeviceById(id) {
    const logContext = {
      action: OPERATION_TYPE.READ,
      resource: 'device',
      id
    };
    
    try {
      OperationLog.logRead('device', { id });
      
      const device = await Device.findById(id);
      
      if (!device) {
        OperationLog.logRead('device', { id, status: 'not_found' });
        return {
          success: false,
          message: '设备不存在',
          code: 404
        };
      }
      
      OperationLog.logRead('device', { 
        id, 
        deviceName: device.deviceName,
        status: 'success'
      });
      
      return {
        success: true,
        data: device,
        message: '查询成功'
      };
    } catch (error) {
      OperationLog.logError(OPERATION_TYPE.READ, 'device', error, logContext);
      
      return {
        success: false,
        message: '查询设备失败',
        error: error.message
      };
    }
  }

  static async getDeviceList(filters = {}) {
    const logContext = {
      action: OPERATION_TYPE.QUERY,
      resource: 'device',
      filters
    };
    
    try {
      OperationLog.logQuery('device_list', { filters });
      
      const devices = await Device.findAll(filters);
      const total = await Device.count(filters);
      
      OperationLog.logQuery('device_list', { 
        count: devices.length,
        total,
        filters,
        status: 'success'
      });
      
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
      OperationLog.logError(OPERATION_TYPE.QUERY, 'device_list', error, logContext);
      
      return {
        success: false,
        message: '查询设备列表失败',
        error: error.message
      };
    }
  }

  static async getIdleDevices() {
    const logContext = {
      action: OPERATION_TYPE.QUERY,
      resource: 'device_idle'
    };
    
    try {
      OperationLog.logQuery('device_idle', {});
      
      const devices = await Device.findIdle();
      const total = await Device.count({ status: 'idle' });
      
      OperationLog.logQuery('device_idle', { 
        count: devices.length,
        total,
        status: 'success'
      });
      
      return {
        success: true,
        data: {
          list: devices,
          total
        },
        message: '查询成功'
      };
    } catch (error) {
      OperationLog.logError(OPERATION_TYPE.QUERY, 'device_idle', error, logContext);
      
      return {
        success: false,
        message: '查询闲置设备失败',
        error: error.message
      };
    }
  }

  static async updateDevice(id, updateData) {
    const logContext = {
      action: OPERATION_TYPE.UPDATE,
      resource: 'device',
      id,
      updateFields: Object.keys(updateData)
    };
    
    try {
      OperationLog.logUpdate('device', { 
        id,
        updateFields: Object.keys(updateData)
      });
      
      const existingDevice = await Device.findById(id);
      
      if (!existingDevice) {
        OperationLog.logUpdate('device', { 
          id,
          status: 'not_found'
        });
        return {
          success: false,
          message: '设备不存在',
          code: 404
        };
      }
      
      const originalData = {
        deviceName: existingDevice.deviceName,
        status: existingDevice.status
      };
      
      const updatedDevice = await Device.update(id, updateData);
      
      OperationLog.logUpdate('device', { 
        id,
        deviceName: updatedDevice.deviceName,
        originalStatus: originalData.status,
        newStatus: updatedDevice.status,
        status: 'success'
      });
      
      return {
        success: true,
        data: updatedDevice,
        message: '设备信息更新成功'
      };
    } catch (error) {
      OperationLog.logError(OPERATION_TYPE.UPDATE, 'device', error, logContext);
      
      return {
        success: false,
        message: '更新设备失败',
        error: error.message
      };
    }
  }

  static async deleteDevice(id) {
    const logContext = {
      action: OPERATION_TYPE.DELETE,
      resource: 'device',
      id
    };
    
    try {
      OperationLog.logDelete('device', { id });
      
      const existingDevice = await Device.findById(id);
      
      if (!existingDevice) {
        OperationLog.logDelete('device', { 
          id,
          status: 'not_found'
        });
        return {
          success: false,
          message: '设备不存在',
          code: 404
        };
      }
      
      const deleted = await Device.delete(id);
      
      if (deleted) {
        OperationLog.logDelete('device', { 
          id,
          deviceName: existingDevice.deviceName,
          status: 'success'
        });
        return {
          success: true,
          message: '设备删除成功'
        };
      } else {
        OperationLog.logDelete('device', { 
          id,
          status: 'failed'
        });
        return {
          success: false,
          message: '设备删除失败'
        };
      }
    } catch (error) {
      OperationLog.logError(OPERATION_TYPE.DELETE, 'device', error, logContext);
      
      return {
        success: false,
        message: '删除设备失败',
        error: error.message
      };
    }
  }

  static async getStatistics() {
    const logContext = {
      action: OPERATION_TYPE.QUERY,
      resource: 'device_statistics'
    };
    
    try {
      OperationLog.logQuery('device_statistics', {});
      
      const total = await Device.count();
      const active = await Device.count({ status: 'active' });
      const idle = await Device.count({ status: 'idle' });
      const maintenance = await Device.count({ status: 'maintenance' });
      const scrapped = await Device.count({ status: 'scrapped' });
      
      OperationLog.logQuery('device_statistics', { 
        total,
        active,
        idle,
        maintenance,
        scrapped,
        status: 'success'
      });
      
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
      OperationLog.logError(OPERATION_TYPE.QUERY, 'device_statistics', error, logContext);
      
      return {
        success: false,
        message: '查询统计信息失败',
        error: error.message
      };
    }
  }
}

module.exports = DeviceService;
