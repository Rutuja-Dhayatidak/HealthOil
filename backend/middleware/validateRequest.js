const { validateObjectId } = require('../utils/validators');

function validationErrorResponse(res, errors, message = 'Please correct the highlighted fields.') {
  return res.status(400).json({
    success: false,
    code: 'VALIDATION_ERROR',
    message,
    errors
  });
}

function validateBody(schemaFn) {
  return (req, res, next) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return validationErrorResponse(res, { _body: 'Request body must be a JSON object.' }, 'Invalid request payload.');
    }
    const { valid, errors, data } = schemaFn(req.body, req);
    if (!valid) {
      return validationErrorResponse(res, errors);
    }
    req.validatedBody = data;
    next();
  };
}

function validateObjectIdParam(...paramNames) {
  return (req, res, next) => {
    const errors = {};
    for (const name of paramNames) {
      const check = validateObjectId(req.params[name], name);
      if (!check.ok) {
        errors[name] = check.error;
      } else {
        req.params[name] = check.value;
      }
    }
    if (Object.keys(errors).length > 0) {
      return validationErrorResponse(res, errors, 'Invalid identifier parameter.');
    }
    next();
  };
}

function allowlistFields(source, allowedKeys) {
  const out = {};
  if (!source || typeof source !== 'object') return out;
  for (const key of allowedKeys) {
    if (Object.hasOwn(source, key)) {
      out[key] = source[key];
    }
  }
  return out;
}

module.exports = {
  validationErrorResponse,
  validateBody,
  validateObjectIdParam,
  allowlistFields
};
