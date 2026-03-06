// CHANGE_COLUMNS_FROM_CSV

import fs from "fs";
import path from "path";
import csv from "csv-parser";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CSV_PATH = path.resolve(__dirname, "../uploads/vehiculos.csv");

const rows = [];

fs.createReadStream(CSV_PATH)
  .pipe(csv())
  .on("data", (row) => {
    rows.push(row);
  })
  .on("end", () => {
    console.log("CSV leído correctamente");
    console.log("Total filas:", rows.length);

    if (rows.length > 0) {
      console.log("Columnas detectadas:");
      console.log(Object.keys(rows[0]));

      console.log("Primer registro:");
      console.log(rows[0]);
    }
  })
  .on("error", (error) => {
    console.error("Error leyendo CSV:", error.message);
  });