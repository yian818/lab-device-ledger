const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const Logger = require('../utils/logger');

const dbPath = path.join(__dirname, '../../data/lab.db');

class Database {
  constructor() {
    this.db = null;
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          Logger.error('数据库连接失败', err.message);
          reject(err);
        } else {
          Logger.info('数据库连接成功');
          resolve();
        }
      });
    });
  }

  initTables() {
    const createDevicesTable = `
      CREATE TABLE IF NOT EXISTS devices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        deviceName TEXT NOT NULL,
        deviceType TEXT NOT NULL,
        deviceModel TEXT,
        serialNumber TEXT,
        manufacturer TEXT,
        purchaseDate TEXT,
        purchasePrice REAL,
        location TEXT,
        manager TEXT,
        status TEXT DEFAULT 'active',
        remark TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `;

    return new Promise((resolve, reject) => {
      this.db.run(createDevicesTable, (err) => {
        if (err) {
          Logger.error('创建设备表失败', err.message);
          reject(err);
        } else {
          Logger.info('设备表初始化完成');
          resolve();
        }
      });
    });
  }

  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          Logger.error('SQL执行失败', { sql, error: err.message });
          reject(err);
        } else {
          resolve({ lastID: this.lastID, changes: this.changes });
        }
      });
    });
  }

  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          Logger.error('SQL查询失败', { sql, error: err.message });
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          Logger.error('SQL查询失败', { sql, error: err.message });
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  close() {
    if (this.db) {
      this.db.close((err) => {
        if (err) {
          Logger.error('数据库关闭失败', err.message);
        } else {
          Logger.info('数据库连接已关闭');
        }
      });
    }
  }
}

const database = new Database();
module.exports = database;
