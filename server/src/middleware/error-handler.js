export const errorHandler = (err, _req, res, _next) => {
  console.error("[error]", err);
  const status = typeof err?.status === "number" ? err.status : 500;
  const message = err?.message ?? "Internal server error";
  res.status(status).json({ error: message });
};
