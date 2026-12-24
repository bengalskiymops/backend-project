const express = require("express");
const pool = require("../db");
const HttpError = require("../errors/HttpError");
const checkApiKey = require("../middleware/checkApiKey");

const router = express.Router();

// GET /api/expenses — список расходов (с опциональными фильтрами и пагинацией)
router.get("/", async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (req.query.categoryId) {
      params.push(Number(req.query.categoryId));
      conditions.push(`e.category_id = $${params.length}`);
    }
    if (req.query.from) {
      params.push(req.query.from);
      conditions.push(`e.spent_at >= $${params.length}`);
    }
    if (req.query.to) {
      params.push(req.query.to);
      conditions.push(`e.spent_at <= $${params.length}`);
    }

    const whereSql = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const countRes = await pool.query(
      `SELECT COUNT(*)::int AS total FROM expenses e ${whereSql}`,
      params
    );
    const total = countRes.rows[0].total;

    const listParams = [...params, limit, offset];
    const result = await pool.query(
      `SELECT e.id, e.amount, e.description, e.spent_at, e.category_id, e.user_id,
              c.name AS category_name, u.email AS user_email
       FROM expenses e
       JOIN categories c ON e.category_id = c.id
       JOIN users u ON e.user_id = u.id
       ${whereSql}
       ORDER BY e.spent_at DESC, e.id DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      listParams
    );

    res.json({
      data: result.rows,
      meta: { page, limit, total, pages: Math.ceil(total / limit) || 0 },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/expenses/:id — один расход
router.get("/:id", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT e.id, e.amount, e.description, e.spent_at, e.category_id, e.user_id,
              c.name AS category_name, u.email AS user_email
       FROM expenses e
       JOIN categories c ON e.category_id = c.id
       JOIN users u ON e.user_id = u.id
       WHERE e.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return next(new HttpError(404, "Расход не найден"));
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/expenses — создать расход
router.post("/", checkApiKey, async (req, res, next) => {
  try {
    const { amount, description, spent_at, spentAt, category_id, categoryId, user_id, userId } =
      req.body;
    const catId = category_id ?? categoryId;
    const usrId = user_id ?? userId;
    const dateVal = spent_at ?? spentAt;

    if (typeof amount !== "number" || amount <= 0 || !catId || !usrId) {
      return next(new HttpError(400, "Нужны amount (> 0), category_id и user_id"));
    }

    const result = await pool.query(
      `INSERT INTO expenses (amount, description, spent_at, category_id, user_id)
       VALUES ($1, $2, COALESCE($3::date, CURRENT_DATE), $4, $5)
       RETURNING *`,
      [amount, description ?? null, dateVal ?? null, catId, usrId]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/expenses/:id — частичное обновление расхода
router.patch("/:id", checkApiKey, async (req, res, next) => {
  try {
    const fields = [];
    const params = [];

    if (req.body.amount !== undefined) {
      if (typeof req.body.amount !== "number" || req.body.amount <= 0) {
        return next(new HttpError(400, "amount должен быть числом больше 0"));
      }
      params.push(req.body.amount);
      fields.push(`amount = $${params.length}`);
    }
    if (req.body.description !== undefined) {
      params.push(req.body.description);
      fields.push(`description = $${params.length}`);
    }
    if (req.body.spent_at !== undefined || req.body.spentAt !== undefined) {
      params.push(req.body.spent_at ?? req.body.spentAt);
      fields.push(`spent_at = $${params.length}`);
    }
    if (req.body.category_id !== undefined || req.body.categoryId !== undefined) {
      params.push(req.body.category_id ?? req.body.categoryId);
      fields.push(`category_id = $${params.length}`);
    }

    if (fields.length === 0) {
      return next(new HttpError(400, "Нет полей для обновления"));
    }

    params.push(req.params.id);
    const result = await pool.query(
      `UPDATE expenses SET ${fields.join(", ")} WHERE id = $${params.length} RETURNING *`,
      params
    );
    if (result.rows.length === 0) {
      return next(new HttpError(404, "Расход не найден"));
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/expenses/:id — удалить расход
router.delete("/:id", checkApiKey, async (req, res, next) => {
  try {
    const result = await pool.query(
      "DELETE FROM expenses WHERE id = $1 RETURNING id",
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return next(new HttpError(404, "Расход не найден"));
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;