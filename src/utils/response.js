class Response {
  static success(data = null, message = '操作成功') {
    return {
      code: 200,
      message,
      data,
      timestamp: new Date().toISOString()
    };
  }

  static error(message = '操作失败', code = 400, data = null) {
    return {
      code,
      message,
      data,
      timestamp: new Date().toISOString()
    };
  }

  static notFound(message = '资源不存在') {
    return this.error(message, 404);
  }

  static serverError(message = '服务器内部错误') {
    return this.error(message, 500);
  }
}

module.exports = Response;
