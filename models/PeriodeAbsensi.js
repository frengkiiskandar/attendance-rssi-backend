import { DataTypes } from "sequelize";
import db from "../config/database.js";

const PeriodeAbsensi = db.define(
  "PeriodeAbsensi",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    namaFile: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    tanggalMulai: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    tanggalSelesai: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    totalData: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    status: {
      type: DataTypes.ENUM("diproses", "selesai", "gagal"),
      defaultValue: "diproses",
    },
  },
  {
    tableName: "periode_absensi",
    timestamps: true,
  }
);

export default PeriodeAbsensi;