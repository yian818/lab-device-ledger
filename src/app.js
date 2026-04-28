const express = require('express');
const jsonStore = require('./config/jsonStore');
const deviceRoutes = require('./routes/deviceRoutes');
const { Response } = require('./utils/response');
const Logger = require('./utils/logger');
const { ErrorHandler, AsyncHandler } = require('./middlewares/errorHandler');
const { deviceCache } = require('./utils/cache');
const { idempotentStore } = require('./middlewares/idempotent');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ 
  limit: '10mb',
  strict: true
}));

app.use(express.urlencoded({ 
  extended: true,
  limit: '10mb'
}));

app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

app.use((req, res, next) => {
  const start = Date.now();
  const originalJson = res.json.bind(res);
  
  res.json = function(body) {
    const duration = Date.now() - start;
    Logger.info('请求完成', {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip
    });
    return originalJson(body);
  };
  
  next();
});

app.use('/api/devices', deviceRoutes);

app.get('/api/health', (req, res) => {
  const stats = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    cacheStats: deviceCache.getStats(),
    pendingRequests: idempotentStore.pendingRequests.size
  };
  res.status(200).json(Response.success(stats, '服务运行正常'));
});

app.use(ErrorHandler.handleNotFound);
app.use(ErrorHandler.handleError);

ErrorHandler.setupUnhandledRejection();
ErrorHandler.setupUncaughtException();

let server;

async function startServer() {
  try {
    await jsonStore.connect();
    await jsonStore.initTables();
    
    server = app.listen(PORT, () => {
      Logger.info(`服务器已启动，端口: ${PORT}`);
      Logger.info(`API文档: http://localhost:${PORT}/api/health`);
      Logger.info(`设备接口: http://localhost:${PORT}/api/devices`);
    });
    
    ErrorHandler.setupSignalHandlers(server);
    
  } catch (error) {
    Logger.error('服务器启动失败', error.message);
    process.exit(1);
  }
}

process.on('beforeExit', () => {
  Logger.info('服务器准备退出，清理资源');
  jsonStore.close();
  idempotentStore.clear();
  deviceCache.invalidateAll();
});

startServer();
