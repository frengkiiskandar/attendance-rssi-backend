
import {
  readAttendanceExcel,
  addAnalysisToExcel,
} from "../services/excelService.js";

import { analyzeAttendance } from "../services/attendanceAnalyzer.js";

export const uploadAttendance = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "File Excel belum dikirim",
      });
    }

    // 1. Membaca Excel
    const { workbook, worksheet, data, headerRow } =
      await readAttendanceExcel(req.file.buffer);

    // 2. Analisis absensi
    const hasilAnalisis = analyzeAttendance(data);

    // 3. Jika frontend meminta JSON
    if (req.query.format === "json") {
      return res.status(200).json({
        message: "Analisis berhasil",
        total: hasilAnalisis.length,
        data: hasilAnalisis,
      });
    }

    // 4. Menambahkan hasil analisis ke Excel
    addAnalysisToExcel(worksheet, hasilAnalisis, headerRow);

    // 5. Membuat buffer Excel
    const buffer = await workbook.xlsx.writeBuffer();

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="hasil-analisis-absensi.xlsx"'
    );

    return res.send(Buffer.from(buffer));

  } catch (error) {
    console.error("Upload error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};
