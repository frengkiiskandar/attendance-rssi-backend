import ExcelJS from "exceljs";

// Mengonversi tanggal Excel menjadi objek Date
const parseExcelDate = (value) => {
  if (value instanceof Date) {
    return value;
  }

  if (typeof value === "string") {
    const [datePart, timePart = "00:00:00"] = value.trim().split(" ");

    const [day, month, year] = datePart.split("/").map(Number);
    const [hour, minute, second] = timePart.split(":").map(Number);

    const date = new Date(year, month - 1, day, hour, minute, second);

    if (isNaN(date.getTime())) {
      throw new Error(`Tanggal Excel tidak valid: ${value}`);
    }

    return date;
  }

  throw new Error(`Format tanggal tidak didukung: ${value}`);
};

export const readAttendanceExcel = async (buffer) => {
  const workbook = new ExcelJS.Workbook();

  await workbook.xlsx.load(buffer);

  const worksheet = workbook.worksheets[0];

  if (!worksheet) {
    throw new Error("Sheet Excel tidak ditemukan");
  }

  let headerRow = null;

  worksheet.eachRow((row, rowNumber) => {
    const values = row.values.map((value) =>
      String(value ?? "")
        .trim()
        .toLowerCase(),
    );

    if (
      values.includes("id") &&
      values.includes("nama") &&
      values.includes("waktu absensi")
    ) {
      headerRow = rowNumber;
    }
  });

  if (!headerRow) {
    throw new Error("Header kolom Excel tidak ditemukan");
  }

  const header = worksheet.getRow(headerRow);
  const columnIndex = {};

  header.eachCell((cell, colNumber) => {
    const name = String(cell.value ?? "")
      .trim()
      .toLowerCase();

    columnIndex[name] = colNumber;
  });

  console.log("HEADER EXCEL :", columnIndex);

  const data = [];

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber <= headerRow) return;

    const getValue = (name) => {
      const index = columnIndex[name];
      return index ? row.getCell(index).value : null;
    };

    const mesinId = getValue("id");
    const nama = getValue("nama");
    const waktuAbsensi = getValue("waktu absensi");

    if (!mesinId || !nama || !waktuAbsensi) return;

    data.push({
      excelRowNumber: rowNumber,
      mesinId: String(mesinId).trim(),
      nama: String(nama).trim(),
      waktuAbsensi: parseExcelDate(waktuAbsensi),
      departemen: getValue("departemen"),
      status: getValue("status"),
      method: getValue("method"),
    });
  });

  return {
    workbook,
    worksheet,
    data,
    headerRow,
    columnIndex,
  };
};

export const addAnalysisToExcel = (worksheet, hasilAnalisis, headerRow) => {
  const headers = [
    "Shift",
    "Tanggal Dinas",
    "Cek Log",
    "Status Masuk",
    "Status Pulang",
    "Menit Terlambat",
    "Menit Pulang Cepat",
  ];

  const startCol = worksheet.getRow(headerRow).cellCount + 1;

  // Tambahkan header
  headers.forEach((header, index) => {
    worksheet.getRow(headerRow).getCell(startCol + index).value = header;
  });

  // Isi hasil analisis pada baris absensi terkait
  for (const hasil of hasilAnalisis) {
    const barisExcel = [
      hasil.masuk?.excelRowNumber,
      hasil.pulang?.excelRowNumber,
    ].filter(Number.isInteger);

    for (const rowNumber of barisExcel) {
      const row = worksheet.getRow(rowNumber);

      const values = [
        hasil.shift || "-",
        hasil.tanggalDinas || "-",
        hasil.keterangan || "-",
        hasil.status || "-",
        hasil.statusPulang || "-",
        hasil.menitTerlambat ?? 0,
        hasil.menitPulangCepat ?? 0,
      ];

      values.forEach((value, index) => {
        row.getCell(startCol + index).value = value;
      });
    }
  }

  // Atur lebar kolom
  const widths = [15, 18, 25, 22, 25, 20, 22];

  widths.forEach((width, index) => {
    worksheet.getColumn(startCol + index).width = width;
  });

  // Styling header
  const header = worksheet.getRow(headerRow);

  headers.forEach((_, index) => {
    const cell = header.getCell(startCol + index);

    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF2563EB" },
    };
    cell.alignment = {
      horizontal: "center",
      vertical: "middle",
    };
  });
};
