const jsonStore = require('../config/jsonStore');
const moment = require('moment');
const { DEVICE_STATUS } = require('../constants');

class Device {
  constructor(data) {
    this.id = data.id;
    this.deviceName = data.deviceName;
    this.deviceType = data.deviceType;
    this.deviceModel = data.deviceModel !== undefined ? data.deviceModel : '';
    this.serialNumber = data.serialNumber !== undefined ? data.serialNumber : '';
    this.manufacturer = data.manufacturer !== undefined ? data.manufacturer : '';
    this.purchaseDate = data.purchaseDate !== undefined ? data.purchaseDate : '';
    this.purchasePrice = data.purchasePrice !== undefined ? data.purchasePrice : null;
    this.location = data.location !== undefined ? data.location : '';
    this.manager = data.manager !== undefined ? data.manager : '';
    this.status = this.normalizeStatus(data.status);
    this.remark = data.remark !== undefined ? data.remark : '';
    this.createdAt = data.createdAt || moment().toISOString();
    this.updatedAt = data.updatedAt || moment().toISOString();
  }

  normalizeStatus(status) {
    if (!status) return DEVICE_STATUS.ACTIVE;
    const normalizedStatus = status.toString().toLowerCase().trim();
    const validStatuses = Object.values(DEVICE_STATUS);
    if (validStatuses.includes(normalizedStatus)) {
      return normalizedStatus;
    }
    return DEVICE_STATUS.ACTIVE;
  }

  static async create(deviceData) {
    const dataStore = jsonStore.readData();
    const now = moment().toISOString();
    
    const device = {
      id: dataStore.nextId,
      deviceName: deviceData.deviceName,
      deviceType: deviceData.deviceType,
      deviceModel: deviceData.deviceModel !== undefined ? deviceData.deviceModel : '',
      serialNumber: deviceData.serialNumber !== undefined ? deviceData.serialNumber : '',
      manufacturer: deviceData.manufacturer !== undefined ? deviceData.manufacturer : '',
      purchaseDate: deviceData.purchaseDate !== undefined ? deviceData.purchaseDate : '',
      purchasePrice: deviceData.purchasePrice !== undefined ? deviceData.purchasePrice : null,
      location: deviceData.location !== undefined ? deviceData.location : '',
      manager: deviceData.manager !== undefined ? deviceData.manager : '',
      status: this.normalizeStatusStatic(deviceData.status),
      remark: deviceData.remark !== undefined ? deviceData.remark : '',
      createdAt: now,
      updatedAt: now
    };
    
    dataStore.devices.push(device);
    dataStore.nextId++;
    
    jsonStore.writeData(dataStore);
    
    return new Device(device);
  }

  static normalizeStatusStatic(status) {
    if (!status) return DEVICE_STATUS.ACTIVE;
    const normalizedStatus = status.toString().toLowerCase().trim();
    const validStatuses = Object.values(DEVICE_STATUS);
    if (validStatuses.includes(normalizedStatus)) {
      return normalizedStatus;
    }
    return DEVICE_STATUS.ACTIVE;
  }

  static async findById(id) {
    const dataStore = jsonStore.readData();
    const numericId = parseInt(id, 10);
    
    if (isNaN(numericId)) {
      return null;
    }
    
    const device = dataStore.devices.find(d => d.id === numericId);
    
    if (!device) {
      return null;
    }
    
    return new Device(device);
  }

  static async findAll(filters = {}) {
    const dataStore = jsonStore.readData();
    let devices = [...dataStore.devices];
    
    if (filters.status !== undefined && filters.status !== null && filters.status !== '') {
      const normalizedStatus = this.normalizeStatusStatic(filters.status);
      devices = devices.filter(d => 
        this.normalizeStatusStatic(d.status) === normalizedStatus
      );
    }
    
    if (filters.deviceType) {
      const searchType = filters.deviceType.toString().toLowerCase().trim();
      devices = devices.filter(d => 
        d.deviceType && d.deviceType.toLowerCase().includes(searchType)
      );
    }
    
    if (filters.deviceName) {
      const searchName = filters.deviceName.toString().toLowerCase().trim();
      devices = devices.filter(d => 
        d.deviceName && d.deviceName.toLowerCase().includes(searchName)
      );
    }
    
    devices.sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return dateB - dateA;
    });
    
    return devices.map(d => new Device(d));
  }

  static async findIdle() {
    return this.findAll({ status: DEVICE_STATUS.IDLE });
  }

  static async update(id, updateData) {
    const dataStore = jsonStore.readData();
    const numericId = parseInt(id, 10);
    
    if (isNaN(numericId)) {
      return null;
    }
    
    const index = dataStore.devices.findIndex(d => d.id === numericId);
    
    if (index === -1) {
      return null;
    }
    
    const now = moment().toISOString();
    const allowedFields = [
      'deviceName', 'deviceType', 'deviceModel', 'serialNumber',
      'manufacturer', 'purchaseDate', 'purchasePrice', 'location',
      'manager', 'status', 'remark'
    ];
    
    const originalDevice = { ...dataStore.devices[index] };
    
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        if (field === 'status') {
          dataStore.devices[index][field] = this.normalizeStatusStatic(updateData[field]);
        } else if (field === 'purchasePrice') {
          if (updateData[field] === null || updateData[field] === '') {
            dataStore.devices[index][field] = null;
          } else {
            const price = parseFloat(updateData[field]);
            dataStore.devices[index][field] = isNaN(price) ? null : price;
          }
        } else {
          dataStore.devices[index][field] = updateData[field];
        }
      }
    }
    
    dataStore.devices[index].updatedAt = now;
    
    jsonStore.writeData(dataStore);
    
    return new Device(dataStore.devices[index]);
  }

  static async delete(id) {
    const dataStore = jsonStore.readData();
    const numericId = parseInt(id, 10);
    
    if (isNaN(numericId)) {
      return false;
    }
    
    const index = dataStore.devices.findIndex(d => d.id === numericId);
    
    if (index === -1) {
      return false;
    }
    
    dataStore.devices.splice(index, 1);
    jsonStore.writeData(dataStore);
    
    return true;
  }

  static async count(filters = {}) {
    const dataStore = jsonStore.readData();
    let devices = dataStore.devices;
    
    if (filters.status !== undefined && filters.status !== null && filters.status !== '') {
      const normalizedStatus = this.normalizeStatusStatic(filters.status);
      devices = devices.filter(d => 
        this.normalizeStatusStatic(d.status) === normalizedStatus
      );
    }
    
    return devices.length;
  }
}

module.exports = Device;
