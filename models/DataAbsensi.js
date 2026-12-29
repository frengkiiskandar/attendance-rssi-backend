import { DataTypes } from "sequelize";
import db from "../config/database.js";

const DataAbsensi = db.define(
  "DataAbsensi",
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

    waktuAbsensi: {
      type: DataTypes.DATE,
      allowNull: false,
    },

    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },

    method: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
  },
  {
    tableName: "data_absensi",
    timestamps: true,
  }
);

export default DataAbsensi;