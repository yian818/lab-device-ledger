const Joi = require('joi');
const Response = require('../utils/response');

class Validator {
  static deviceSchema = Joi.object({
    deviceName: Joi.string().required().min(1).max(100)
      .messages({
        'string.base': '设备名称必须为字符串',
        'string.empty': '设备名称不能为空',
        'string.min': '设备名称至少1个字符',
        'string.max': '设备名称最多100个字符',
        'any.required': '设备名称为必填项'
      }),
    deviceType: Joi.string().required().min(1).max(50)
      .messages({
        'string.base': '设备类型必须为字符串',
        'string.empty': '设备类型不能为空',
        'string.min': '设备类型至少1个字符',
        'string.max': '设备类型最多50个字符',
        'any.required': '设备类型为必填项'
      }),
    deviceModel: Joi.string().allow('').max(50)
      .messages({
        'string.base': '设备型号必须为字符串',
        'string.max': '设备型号最多50个字符'
      }),
    serialNumber: Joi.string().allow('').max(50)
      .messages({
        'string.base': '序列号必须为字符串',
        'string.max': '序列号最多50个字符'
      }),
    manufacturer: Joi.string().allow('').max(100)
      .messages({
        'string.base': '生产厂商必须为字符串',
        'string.max': '生产厂商最多100个字符'
      }),
    purchaseDate: Joi.string().isoDate().allow('')
      .messages({
        'string.base': '购买日期必须为字符串',
        'string.isoDate': '购买日期格式无效，请使用YYYY-MM-DD格式'
      }),
    purchasePrice: Joi.number().positive().allow(null)
      .messages({
        'number.base': '购买价格必须为数字',
        'number.positive': '购买价格必须为正数'
      }),
    location: Joi.string().allow('').max(100)
      .messages({
        'string.base': '存放位置必须为字符串',
        'string.max': '存放位置最多100个字符'
      }),
    manager: Joi.string().allow('').max(50)
      .messages({
        'string.base': '负责人必须为字符串',
        'string.max': '负责人最多50个字符'
      }),
    status: Joi.string().valid('active', 'idle', 'maintenance', 'scrapped')
      .default('active')
      .messages({
        'string.base': '设备状态必须为字符串',
        'any.only': '设备状态必须为active、idle、maintenance或scrapped'
      }),
    remark: Joi.string().allow('').max(500)
      .messages({
        'string.base': '备注必须为字符串',
        'string.max': '备注最多500个字符'
      })
  });

  static validateDevice(req, res, next) {
    const { error } = Validator.deviceSchema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => detail.message);
      return res.status(400).json(Response.error('参数校验失败', 400, { errors }));
    }
    
    next();
  }

  static validateDeviceUpdate(req, res, next) {
    const updateSchema = Validator.deviceSchema.fork(
      ['deviceName', 'deviceType'],
      schema => schema.optional()
    );
    
    const { error } = updateSchema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => detail.message);
      return res.status(400).json(Response.error('参数校验失败', 400, { errors }));
    }
    
    next();
  }

  static validateId(req, res, next) {
    const id = req.params.id;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json(Response.error('无效的设备ID', 400));
    }
    
    req.params.id = parseInt(id);
    next();
  }
}

module.exports = Validator;
