import express from "express";
import { body } from "express-validator";
import { generateCertificate, getCertificate, listCertificates, verifyCertificate } from "../controllers/certificateController.js";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.get("/", protect, authorize("student"), listCertificates);
router.post("/generate", protect, authorize("student"), body("attemptId").isMongoId(), validate, generateCertificate);
router.get("/verify/:certificateId", verifyCertificate);
router.get("/:id", protect, authorize("student"), getCertificate);

export default router;
