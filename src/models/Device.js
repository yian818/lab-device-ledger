const jsonStore = require('../config/jsonStore');
const moment = require('moment');

class Device {
  constructor(data) {
    this.id = data.id;
    this.deviceName = data.deviceName;
    this.deviceType = data.deviceType;
    this.deviceModel = data.deviceModel || '';
    this.serialNumber = data.serialNumber || '';
    this.manufacturer = data.manufacturer || '';
    this.purchaseDate = data.purchaseDate || '';
    this.purchasePrice = data.purchasePrice || null;
    this.location = data.location || '';
    this.manager = data.manager || '';
    this.status = data.status || 'active';
    this.remark = data.remark || '';
    this.createdAt = data.createdAt || moment().toISOString();
    this.updatedAt = data.updatedAt || moment().toISOString();
  }

  static async create(deviceData) {
    const dataStore = jsonStore.readData();
    const now = moment().toISOString();
    
    const device = {
      id: dataStore.nextId,
      deviceName: deviceData.deviceName,
      deviceType: deviceData.deviceType,
      deviceModel: deviceData.deviceModel || '',
      serialNumber: deviceData.serialNumber || '',
      manufacturer: deviceData.manufacturer || '',
      purchaseDate: deviceData.purchaseDate || '',
      purchasePrice: deviceData.purchasePrice || null,
      location: deviceData.location || '',
      manager: deviceData.manager || '',
      status: deviceData.status || 'active',
      remark: deviceData.remark || '',
      createdAt: now,
      updatedAt: now
    };
    
    dataStore.devices.push(device);
    dataStore.nextId++;
    
    jsonStore.writeData(dataStore);
    
    return new Device(device);
  }

  static async findById(id) {
    const dataStore = jsonStore.readData();
    const device = dataStore.devices.find(d => d.id === id);
    
    if (!device) {
      return null;
    }
    
    return new Device(device);
  }

  static async findAll(filters = {}) {
    const dataStore = jsonStore.readData();
    let devices = [...dataStore.devices];
    
    if (filters.status) {
      devices = devices.filter(d => d.status === filters.status);
    }
    
    if (filters.deviceType) {
      devices = devices.filter(d => 
        d.deviceType.toLowerCase().includes(filters.deviceType.toLowerCase())
      );
    }
    
    if (filters.deviceName) {
      devices = devices.filter(d => 
        d.deviceName.toLowerCase().includes(filters.deviceName.toLowerCase())
      );
    }
    
    devices.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    return devices.map(d => new Device(d));
  }

  static async findIdle() {
    return this.findAll({ status: 'idle' });
  }

  static async update(id, updateData) {
    const dataStore = jsonStore.readData();
    const index = dataStore.devices.findIndex(d => d.id === id);
    
    if (index === -1) {
      return null;
    }
    
    const now = moment().toISOString();
    const allowedFields = [
      'deviceName', 'deviceType', 'deviceModel', 'serialNumber',
      'manufacturer', 'purchaseDate', 'purchasePrice', 'location',
      'manager', 'status', 'remark'
    ];
    
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        dataStore.devices[index][field] = updateData[field];
      }
    }
    
    dataStore.devices[index].updatedAt = now;
    
    jsonStore.writeData(dataStore);
    
    return new Device(dataStore.devices[index]);
  }

  static async delete(id) {
    const dataStore = jsonStore.readData();
    const index = dataStore.devices.findIndex(d => d.id === id);
    
    if (index === -1) {
      return false;
    }
    
    dataStore.devices.splice(index, 1);
    jsonStore.writeData(dataStore);
    
    return true;
  }

  static async count(filters = {}) {
    let devices = jsonStore.readData().devices;
    
    if (filters.status) {
      devices = devices.filter(d => d.status === filters.status);
    }
    
    return devices.length;
  }
}

module.exports = Device;
