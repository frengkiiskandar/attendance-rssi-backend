import { DataTypes } from "sequelize";
import db from "../config/database.js";

const HasilAnalisis = db.define(
  "HasilAnalisis",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    karyawanId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    periodeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    tanggalDinas: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    shift: {
      type: DataTypes.ENUM("kantor", "pagi", "siang", "malam"),
      allowNull: true,
    },

    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },

    menitTerlambat: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    durasiKerja: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    keterangan: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "hasil_analisis",
    timestamps: true,
  }
);

export default HasilAnalisis;