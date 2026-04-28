const express = require('express');
const DeviceController = require('../controllers/deviceController');
const Validator = require('../middlewares/validator');

const router = express.Router();

router.get('/statistics', DeviceController.getStatistics);

router.get('/idle', DeviceController.getIdleDevices);

router.get('/:id', 
  Validator.validateId, 
  DeviceController.getDeviceById
);

router.get('/', 
  Validator.validateQueryParams,
  DeviceController.getDeviceList
);

router.post('/', 
  Validator.validateDevice, 
  DeviceController.createDevice
);

router.put('/:id', 
  Validator.validateId, 
  Validator.validateDeviceUpdate, 
  DeviceController.updateDevice
);

router.delete('/:id', 
  Validator.validateId, 
  DeviceController.deleteDevice
);

module.exports = router;
