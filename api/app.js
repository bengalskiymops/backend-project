require("dotenv").config();

const express = require("express");
const HttpError = require("./errors/HttpError");
const errorHandler = require("./middleware/errorHandler");
const expensesRouter = require("./routes/expenses");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/expenses", expensesRouter);

app.use((req, res, next) => {
  next(new HttpError(404, "Маршрут не найден"));
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});