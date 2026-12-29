import express from "express";
import multer from "multer";
import { uploadAttendance } from "../controllers/attendanceController.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
});

router.post("/upload", upload.single("file"), uploadAttendance);

export default router;