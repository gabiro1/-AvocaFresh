export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: errors,
        },
      });
    }

    req.validatedBody = result.data;
    next();
  };
}

function validateRequestPart(schema, source, target, message) {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message,
          details: result.error.flatten().fieldErrors,
        },
      });
    }
    req[target] = result.data;
    next();
  };
}

export const validateQuery = (schema) => validateRequestPart(schema, 'query', 'validatedQuery', 'Invalid query parameters');
export const validateParams = (schema) => validateRequestPart(schema, 'params', 'validatedParams', 'Invalid route parameters');
