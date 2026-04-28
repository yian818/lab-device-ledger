const fs = require('fs');
const path = require('path');
const moment = require('moment');
const Logger = require('../utils/logger');

class JsonStore {
  constructor() {
    this.dataPath = path.join(__dirname, '../../data/devices.json');
    this.ensureDataDirectory();
  }

  ensureDataDirectory() {
    const dataDir = path.dirname(this.dataPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
      Logger.info('数据目录已创建', { path: dataDir });
    }
    
    if (!fs.existsSync(this.dataPath)) {
      this.writeData({ devices: [], nextId: 1 });
      Logger.info('数据文件已初始化', { path: this.dataPath });
    }
  }

  readData() {
    try {
      const rawData = fs.readFileSync(this.dataPath, 'utf-8');
      return JSON.parse(rawData);
    } catch (error) {
      Logger.error('读取数据文件失败', error.message);
      return { devices: [], nextId: 1 };
    }
  }

  writeData(data) {
    try {
      fs.writeFileSync(this.dataPath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      Logger.error('写入数据文件失败', error.message);
      throw error;
    }
  }

  run(sql, params = []) {
    return Promise.reject(new Error('JSON存储不支持SQL操作'));
  }

  get(sql, params = []) {
    return Promise.reject(new Error('JSON存储不支持SQL操作'));
  }

  all(sql, params = []) {
    return Promise.reject(new Error('JSON存储不支持SQL操作'));
  }

  connect() {
    Logger.info('JSON存储已初始化');
    return Promise.resolve();
  }

  initTables() {
    Logger.info('JSON数据表结构已就绪');
    return Promise.resolve();
  }

  close() {
    Logger.info('JSON存储连接已关闭');
  }
}

const jsonStore = new JsonStore();
module.exports = jsonStore;
