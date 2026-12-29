import { DataTypes } from "sequelize";
import db from "../config/database.js";

const Karyawan = db.define(
  "Karyawan",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    mesinId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      field: "mesin_id",
    },

    nama: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    departemen: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },

    aktif: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: "karyawan",
    timestamps: true,
  }
);

export default Karyawan;