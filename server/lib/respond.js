/**
 * Unified response helpers.
 * Every endpoint returns { success, data, error } so the frontend
 * can check res.data.success before destructuring.
 */

export function ok(res, data, status = 200) {
  return res.status(status).json({ success: true, data, error: null })
}

export function fail(res, message, status = 500) {
  return res.status(status).json({ success: false, data: null, error: { message } })
}
