const { CACHE_CONFIG } = require('../constants');
const Logger = require('../utils/logger');

class CacheStore {
  constructor() {
    this.cache = new Map();
    this.ttlConfig = new Map();
    this.cleanupTimer = null;
    this.hits = 0;
    this.misses = 0;
    this.startCleanup();
  }

  startCleanup() {
    this.cleanupTimer = setInterval(() => {
      this.cleanupExpired();
    }, CACHE_CONFIG.CLEANUP_INTERVAL);
  }

  cleanupExpired() {
    const now = Date.now();
    let expiredCount = 0;
    
    for (const [key, ttl] of this.ttlConfig) {
      if (now > ttl) {
        this.cache.delete(key);
        this.ttlConfig.delete(key);
        expiredCount++;
      }
    }
    
    if (expiredCount > 0) {
      Logger.debug('缓存清理完成', { expired: expiredCount, remaining: this.cache.size });
    }
  }

  set(key, value, ttl = CACHE_CONFIG.DEFAULT_TTL) {
    if (this.cache.size >= CACHE_CONFIG.MAX_ITEMS) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
        this.ttlConfig.delete(oldestKey);
        Logger.debug('缓存已满，删除最早条目', { key: oldestKey });
      }
    }
    
    this.cache.set(key, value);
    this.ttlConfig.set(key, Date.now() + ttl);
  }

  get(key) {
    const ttl = this.ttlConfig.get(key);
    const now = Date.now();
    
    if (!ttl || now > ttl) {
      this.cache.delete(key);
      this.ttlConfig.delete(key);
      this.misses++;
      return null;
    }
    
    this.hits++;
    return this.cache.get(key);
  }

  has(key) {
    const ttl = this.ttlConfig.get(key);
    if (!ttl || Date.now() > ttl) {
      this.cache.delete(key);
      this.ttlConfig.delete(key);
      return false;
    }
    return this.cache.has(key);
  }

  delete(key) {
    this.cache.delete(key);
    this.ttlConfig.delete(key);
  }

  clear() {
    this.cache.clear();
    this.ttlConfig.clear();
    this.hits = 0;
    this.misses = 0;
  }

  getStats() {
    const total = this.hits + this.misses;
    return {
      size: this.cache.size,
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? (this.hits / total * 100).toFixed(2) + '%' : '0%'
    };
  }

  destroy() {
    this.clear();
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }
}

class DeviceCache {
  constructor() {
    this.cache = new CacheStore();
  }

  generateKey(prefix, ...params) {
    const paramString = params.map(p => JSON.stringify(p)).join(':');
    return `${prefix}:${paramString}`;
  }

  getDeviceList(filters) {
    const key = this.generateKey('device:list', filters);
    return this.cache.get(key);
  }

  setDeviceList(filters, data) {
    const key = this.generateKey('device:list', filters);
    this.cache.set(key, data, CACHE_CONFIG.DEVICE_LIST_TTL);
  }

  getDeviceById(id) {
    const key = this.generateKey('device:detail', id);
    return this.cache.get(key);
  }

  setDeviceById(id, data) {
    const key = this.generateKey('device:detail', id);
    this.cache.set(key, data, CACHE_CONFIG.DEVICE_DETAIL_TTL);
  }

  getStatistics() {
    return this.cache.get('device:statistics');
  }

  setStatistics(data) {
    this.cache.set('device:statistics', data, CACHE_CONFIG.STATISTICS_TTL);
  }

  invalidateDevice(id) {
    this.cache.delete(this.generateKey('device:detail', id));
    this.invalidateAllLists();
    this.cache.delete('device:statistics');
  }

  invalidateAllLists() {
    for (const key of this.cache.cache.keys()) {
      if (key.startsWith('device:list:')) {
        this.cache.delete(key);
      }
    }
  }

  invalidateAll() {
    this.cache.clear();
  }

  getStats() {
    return this.cache.getStats();
  }
}

const deviceCache = new DeviceCache();

module.exports = {
  CacheStore,
  DeviceCache,
  deviceCache
};
