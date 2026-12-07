/** Consistent JSON envelope: { success, message, data, meta? } */
export const sendSuccess = (res, { data = null, message = 'OK', statusCode = 200, meta } = {}) => {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
};

export const sendFailure = (res, { message = 'Request failed', statusCode = 400, data = null, errors } = {}) => {
  const body = { success: false, message, data };
  if (errors) body.errors = errors;
  return res.status(statusCode).json(body);
};
