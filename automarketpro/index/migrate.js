// index/migrate.js
// CHANGE_COLUMNS_FROM_CSV
// ADJUST_MIGRATION_LOGIC

import fs from "fs";
import path from "path";
import csv from "csv-parser";
import { fileURLToPath } from "url";
import { mysqlPool } from "../config/mysql.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CSV_PATH = path.resolve(__dirname, "../uploads/vehiculos.csv");

async function runMigration() {
  const rows = [];

  try {
    fs.createReadStream(CSV_PATH)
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
              console.error("Error en fila:", row);
              console.error(error.message);
              skipped++;
            }
          }
        }

        console.log("Migración finalizada");
        console.log("Insertados:", inserted);
        console.log("Omitidos:", skipped);

        await mysqlPool.end();
      });
  } catch (error) {
    console.error("Error general en migración:", error.message);
    await mysqlPool.end();
  }
}

runMigration();