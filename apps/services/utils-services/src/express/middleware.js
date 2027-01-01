export function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

export function httpError(status, detail, code) {
  const error = new Error(detail);
  error.status = status;
  error.detail = detail;
  if (code) error.code = code;
  return error;
}

export function ExpressErrorHandler(error, _req, res, _next) {
  if (error?.type === "entity.too.large") {
    res.status(413).json({ detail: "Request body is too large" });
    return;
  }
  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({ detail: "Invalid JSON body" });
    return;
  }
  if (error?.code === "23505") {
    res.status(409).json({ detail: "Receipt ID is already used" });
    return;
  }
  if (error?.code === "22P02") {
    res.status(400).json({ detail: "Invalid id" });
    return;
  }

  const status = Number(error.status || error.statusCode || 500);
  const detail =
    status >= 500 ? "Internal server error" : error.detail || error.message || "Request failed";

  if (status >= 500) {
    console.error(error);
  }

  const payload = { detail };
  if (status < 500 && error.code && error.code !== "23505" && error.code !== "22P02") {
    payload.code = error.code;
  }
  res.status(status).json(payload);
}
