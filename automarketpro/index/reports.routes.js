// index/reports.routes.js

import express from "express";
import { Storie } from "./storie.model.js";

const router = express.Router();

/**
 * GET /api/reports/history
 * Historial general
 */
router.get("/history", async (req, res) => {
  try {
    const history = await Storie.find().sort({ createdAt: -1 });

    return res.json({
      ok: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error.message
    });
  }
});

/**
 * GET /api/reports/history/:plate
 * Historial por placa
 */
router.get("/history/:plate", async (req, res) => {
  try {
    const { plate } = req.params;

    const history = await Storie.find({ plate }).sort({ createdAt: -1 });

    return res.json({
      ok: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error.message
    });
  }
});

export default router;