const express = require('express');
const jsonStore = require('./config/jsonStore');
const deviceRoutes = require('./routes/deviceRoutes');
const Response = require('./utils/response');
const Logger = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json');
  next();
});

app.use('/api/devices', deviceRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json(Response.success({ status: 'ok' }, '服务运行正常'));
});

app.use((req, res) => {
  res.status(404).json(Response.notFound('请求的接口不存在'));
});

app.use((err, req, res, next) => {
  Logger.error('服务器错误', err.message);
  res.status(500).json(Response.serverError());
});

async function startServer() {
  try {
    await jsonStore.connect();
    await jsonStore.initTables();
    
    app.listen(PORT, () => {
      Logger.info(`服务器已启动，端口: ${PORT}`);
      Logger.info(`API文档: http://localhost:${PORT}/api/health`);
      Logger.info(`设备接口: http://localhost:${PORT}/api/devices`);
    });
  } catch (error) {
    Logger.error('服务器启动失败', error.message);
    process.exit(1);
  }
}

process.on('SIGINT', () => {
  Logger.info('正在关闭服务器...');
  jsonStore.close();
  process.exit(0);
});

startServer();
