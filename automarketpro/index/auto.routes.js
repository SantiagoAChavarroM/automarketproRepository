// index/auto.routes.js
// ADJUST_ENDPOINTS if route names change

import express from "express";
import { mysqlPool } from "../config/mysql.js";
import { Storie } from "./storie.model.js";

const router = express.Router();

/**
 * CREATE
 * POST /api/autos
 */
router.post("/", async (req, res) => {
  try {
    const { plate, brand, model, year, color, status } = req.body;

    if (!plate || !brand) {
      return res.status(400).json({
        ok: false,
        message: "plate and brand are required"
      });
    }

    const [result] = await mysqlPool.query(
      `
      INSERT INTO auto (plate, brand, model, year, color, status)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [plate, brand, model || null, year || null, color || null, status || "available"]
    );

    await Storie.create({
      event_type: "AUTO_CREATED",
      auto_id: result.insertId,
      plate,
      details: {
        brand,
        model: model || null,
        year: year || null,
        color: color || null,
        status: status || "available"
      }
    });

    return res.status(201).json({
      ok: true,
      message: "Auto created successfully",
      id: result.insertId
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        ok: false,
        message: "Plate already exists"
      });
    }

    return res.status(500).json({
      ok: false,
      message: error.message
    });
  }
});

/**
 * READ
 * GET /api/autos
 */
router.get("/", async (req, res) => {
  try {
    const [rows] = await mysqlPool.query(
      `
      SELECT id, plate, brand, model, year, color, status
      FROM auto
      ORDER BY id DESC
      `
    );

    return res.json({
      ok: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error.message
    });
  }
});

/**
 * READ BY UNIQUE FIELD
 * GET /api/autos/:plate
 */
router.get("/:plate", async (req, res) => {
  try {
    const { plate } = req.params;

    const [rows] = await mysqlPool.query(
      `
      SELECT id, plate, brand, model, year, color, status
      FROM auto
      WHERE plate = ?
      `,
      [plate]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        ok: false,
        message: "Auto not found"
      });
    }

    return res.json({
      ok: true,
      data: rows[0]
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error.message
    });
  }
});

/**
 * UPDATE
 * PUT /api/autos/:id
 */
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { brand, model, year, color, status } = req.body;

    const [currentRows] = await mysqlPool.query(
      `
      SELECT id, plate, brand, model, year, color, status
      FROM auto
      WHERE id = ?
      `,
      [id]
    );

    if (currentRows.length === 0) {
      return res.status(404).json({
        ok: false,
        message: "Auto not found"
      });
    }

    const currentAuto = currentRows[0];

    const [result] = await mysqlPool.query(
      `
      UPDATE auto
      SET brand = ?, model = ?, year = ?, color = ?, status = ?
      WHERE id = ?
      `,
      [brand, model, year, color || null, status || "available", id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        ok: false,
        message: "Auto not found"
      });
    }

    await Storie.create({
      event_type: "AUTO_UPDATED",
      auto_id: Number(id),
      plate: currentAuto.plate,
      details: {
        previous: currentAuto,
        next: {
          brand,
          model,
          year,
          color: color || null,
          status: status || "available"
        }
      }
    });

    return res.json({
      ok: true,
      message: "Auto updated successfully"
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error.message
    });
  }
});

/**
 * DELETE
 * DELETE /api/autos/:id
 */
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [currentRows] = await mysqlPool.query(
      `
      SELECT id, plate, brand, model, year, color, status
      FROM auto
      WHERE id = ?
      `,
      [id]
    );

    if (currentRows.length === 0) {
      return res.status(404).json({
        ok: false,
        message: "Auto not found"
      });
    }

    const currentAuto = currentRows[0];

    const [result] = await mysqlPool.query(
      `
      DELETE FROM auto
      WHERE id = ?
      `,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        ok: false,
        message: "Auto not found"
      });
    }

    await Storie.create({
      event_type: "AUTO_DELETED",
      auto_id: Number(id),
      plate: currentAuto.plate,
      details: currentAuto
    });

    return res.json({
      ok: true,
      message: "Auto deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message:
        error.code === "ER_ROW_IS_REFERENCED_2"
          ? "Cannot delete auto with related transactions"
          : error.message
    });
  }
});

export default router;