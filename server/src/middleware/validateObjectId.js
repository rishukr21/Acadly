import mongoose from 'mongoose';
import { errorResponse } from '../utils/responseHandler.js';

/**
 * Middleware to validate one or more route params as valid MongoDB ObjectIds
 */
export const validateObjectId = (...paramNames) => {
  return (req, res, next) => {
    for (const paramName of paramNames) {
      const value = req.params[paramName];
      if (value && !mongoose.Types.ObjectId.isValid(value)) {
        return errorResponse(res, `Invalid identifier format for ${paramName}.`, 400);
      }
    }
    next();
  };
};
