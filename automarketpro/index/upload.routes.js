// index/upload.routes.js

import express from "express";
import multer from "multer";
import fs from "fs";
import csv from "csv-parser";
import { mysqlPool } from "../config/mysql.js";

const router = express.Router();

// CHANGE_COLUMNS_FROM_CSV

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});

const upload = multer({ storage });

router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        ok: false,
        message: "File is required. Send it in form-data with key 'file'"
      });
    }

    const filePath = req.file.path;
    const rows = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => {
        rows.push(row);
      })
      .on("end", async () => {
        let inserted = 0;
        let skipped = 0;

        for (const row of rows) {
          try {
            const plate = row.placa?.trim();
            const brand = row.marca?.trim();
            const color = row.color?.trim() || null;

            const status =
              row.estado_operacion?.trim().toLowerCase() === "vendido"
                ? "sold"
                : "available";

            if (!plate || !brand) {
              skipped++;
              continue;
            }

            await mysqlPool.query(
              `
              INSERT INTO auto (plate, brand, model, year, color, status)
              VALUES (?, ?, ?, ?, ?, ?)
              `,
              [plate, brand, null, null, color, status]
            );

            inserted++;
          } catch (error) {
            if (error.code === "ER_DUP_ENTRY") {
              skipped++;
            } else {
              console.error("CSV row error:", error.message, row);
              skipped++;
            }
          }
        }

        return res.json({
          ok: true,
          inserted,
          skipped
        });
      });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error.message
    });
  }
});

export default router;