const Joi = require('joi');
const Response = require('../utils/response');
const { DEVICE_STATUS, VALIDATION_RULES } = require('../constants');

class Validator {
  static deviceSchema = Joi.object({
    deviceName: Joi.string()
      .required()
      .min(VALIDATION_RULES.DEVICE_NAME_MIN)
      .max(VALIDATION_RULES.DEVICE_NAME_MAX)
      .trim()
      .messages({
        'string.base': '设备名称必须为字符串',
        'string.empty': '设备名称不能为空',
        'string.min': `设备名称至少${VALIDATION_RULES.DEVICE_NAME_MIN}个字符`,
        'string.max': `设备名称最多${VALIDATION_RULES.DEVICE_NAME_MAX}个字符`,
        'any.required': '设备名称为必填项'
      }),
    deviceType: Joi.string()
      .required()
      .min(VALIDATION_RULES.DEVICE_TYPE_MIN)
      .max(VALIDATION_RULES.DEVICE_TYPE_MAX)
      .trim()
      .messages({
        'string.base': '设备类型必须为字符串',
        'string.empty': '设备类型不能为空',
        'string.min': `设备类型至少${VALIDATION_RULES.DEVICE_TYPE_MIN}个字符`,
        'string.max': `设备类型最多${VALIDATION_RULES.DEVICE_TYPE_MAX}个字符`,
        'any.required': '设备类型为必填项'
      }),
    deviceModel: Joi.string()
      .allow('')
      .max(VALIDATION_RULES.DEVICE_MODEL_MAX)
      .trim()
      .messages({
        'string.base': '设备型号必须为字符串',
        'string.max': `设备型号最多${VALIDATION_RULES.DEVICE_MODEL_MAX}个字符`
      }),
    serialNumber: Joi.string()
      .allow('')
      .max(VALIDATION_RULES.SERIAL_NUMBER_MAX)
      .trim()
      .messages({
        'string.base': '序列号必须为字符串',
        'string.max': `序列号最多${VALIDATION_RULES.SERIAL_NUMBER_MAX}个字符`
      }),
    manufacturer: Joi.string()
      .allow('')
      .max(VALIDATION_RULES.MANUFACTURER_MAX)
      .trim()
      .messages({
        'string.base': '生产厂商必须为字符串',
        'string.max': `生产厂商最多${VALIDATION_RULES.MANUFACTURER_MAX}个字符`
      }),
    purchaseDate: Joi.string()
      .allow('')
      .allow(null)
      .isoDate()
      .messages({
        'string.base': '购买日期必须为字符串',
        'string.isoDate': '购买日期格式无效，请使用YYYY-MM-DD格式'
      }),
    purchasePrice: Joi.number()
      .allow(null)
      .allow('')
      .min(VALIDATION_RULES.PURCHASE_PRICE_MIN)
      .max(VALIDATION_RULES.PURCHASE_PRICE_MAX)
      .precision(2)
      .messages({
        'number.base': '购买价格必须为数字',
        'number.min': `购买价格不能小于${VALIDATION_RULES.PURCHASE_PRICE_MIN}`,
        'number.max': `购买价格不能超过${VALIDATION_RULES.PURCHASE_PRICE_MAX}`
      }),
    location: Joi.string()
      .allow('')
      .max(VALIDATION_RULES.LOCATION_MAX)
      .trim()
      .messages({
        'string.base': '存放位置必须为字符串',
        'string.max': `存放位置最多${VALIDATION_RULES.LOCATION_MAX}个字符`
      }),
    manager: Joi.string()
      .allow('')
      .max(VALIDATION_RULES.MANAGER_MAX)
      .trim()
      .messages({
        'string.base': '负责人必须为字符串',
        'string.max': `负责人最多${VALIDATION_RULES.MANAGER_MAX}个字符`
      }),
    status: Joi.string()
      .valid(...Object.values(DEVICE_STATUS))
      .default(DEVICE_STATUS.ACTIVE)
      .trim()
      .messages({
        'string.base': '设备状态必须为字符串',
        'any.only': `设备状态必须为: ${Object.values(DEVICE_STATUS).join('、')}`
      }),
    remark: Joi.string()
      .allow('')
      .max(VALIDATION_RULES.REMARK_MAX)
      .trim()
      .messages({
        'string.base': '备注必须为字符串',
        'string.max': `备注最多${VALIDATION_RULES.REMARK_MAX}个字符`
      })
  });

  static querySchema = Joi.object({
    status: Joi.string()
      .valid(...Object.values(DEVICE_STATUS))
      .trim()
      .optional()
      .messages({
        'string.base': '状态参数必须为字符串',
        'any.only': `状态参数必须为: ${Object.values(DEVICE_STATUS).join('、')}`
      }),
    deviceType: Joi.string()
      .max(VALIDATION_RULES.DEVICE_TYPE_MAX)
      .trim()
      .optional()
      .messages({
        'string.base': '设备类型参数必须为字符串',
        'string.max': `设备类型参数最多${VALIDATION_RULES.DEVICE_TYPE_MAX}个字符`
      }),
    deviceName: Joi.string()
      .max(VALIDATION_RULES.DEVICE_NAME_MAX)
      .trim()
      .optional()
      .messages({
        'string.base': '设备名称参数必须为字符串',
        'string.max': `设备名称参数最多${VALIDATION_RULES.DEVICE_NAME_MAX}个字符`
      })
  });

  static validateDevice(req, res, next) {
    const { error, value } = Validator.deviceSchema.validate(req.body, { 
      abortEarly: false,
      convert: true
    });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      return res.status(400).json(Response.error('参数校验失败', 400, { errors }));
    }
    
    req.body = value;
    next();
  }

  static validateDeviceUpdate(req, res, next) {
    const updateSchema = Validator.deviceSchema.fork(
      ['deviceName', 'deviceType'],
      schema => schema.optional()
    );
    
    const { error, value } = updateSchema.validate(req.body, { 
      abortEarly: false,
      convert: true
    });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      return res.status(400).json(Response.error('参数校验失败', 400, { errors }));
    }
    
    req.body = value;
    next();
  }

  static validateId(req, res, next) {
    const id = req.params.id;
    
    if (!id) {
      return res.status(400).json(Response.error('设备ID不能为空', 400));
    }
    
    const numericId = parseInt(id, 10);
    
    if (isNaN(numericId)) {
      return res.status(400).json(Response.error('设备ID必须为有效数字', 400));
    }
    
    if (numericId <= 0) {
      return res.status(400).json(Response.error('设备ID必须为正整数', 400));
    }
    
    req.params.id = numericId;
    next();
  }

  static validateQueryParams(req, res, next) {
    const { error, value } = Validator.querySchema.validate(req.query, { 
      abortEarly: false,
      convert: true
    });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      return res.status(400).json(Response.error('查询参数校验失败', 400, { errors }));
    }
    
    req.query = value;
    next();
  }
}

module.exports = Validator;
