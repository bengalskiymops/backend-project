const HttpError = require("../errors/HttpError");

function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Некорректный JSON" });
  }

  if (err instanceof HttpError) {
    const body = { error: err.message };
    if (err.details) body.details = err.details;
    return res.status(err.status).json(body);
  }

  if (err.code === "22P02") {
    return res.status(400).json({ error: "Некорректный формат параметра" });
  }

  if (err.code === "23503") {
    return res.status(400).json({ error: "Указанный пользователь или категория не найдены" });
  }

  console.error(err);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
}

module.exports = errorHandler;