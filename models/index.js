import db from "../config/database.js";

import Karyawan from "./Karyawan.js";
import PeriodeAbsensi from "./PeriodeAbsensi.js";
import DataAbsensi from "./DataAbsensi.js";
import HasilAnalisis from "./HasilAnalisis.js";

// Karyawan
Karyawan.hasMany(DataAbsensi, {
  foreignKey: "karyawanId",
});

DataAbsensi.belongsTo(Karyawan, {
  foreignKey: "karyawanId",
});

// Periode
PeriodeAbsensi.hasMany(DataAbsensi, {
  foreignKey: "periodeId",
});

DataAbsensi.belongsTo(PeriodeAbsensi, {
  foreignKey: "periodeId",
});

// Hasil analisis
Karyawan.hasMany(HasilAnalisis, {
  foreignKey: "karyawanId",
});

HasilAnalisis.belongsTo(Karyawan, {
  foreignKey: "karyawanId",
});

PeriodeAbsensi.hasMany(HasilAnalisis, {
  foreignKey: "periodeId",
});

HasilAnalisis.belongsTo(PeriodeAbsensi, {
  foreignKey: "periodeId",
});

export {
  db,
  Karyawan,
  PeriodeAbsensi,
  DataAbsensi,
  HasilAnalisis,
};