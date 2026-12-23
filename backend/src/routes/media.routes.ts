import { Router } from "express";
import multer from "multer";
import {
  deleteMedia,
  getMediaAuth,
  listMedia,
  uploadMedia,
} from "../controllers/media.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { verifyCsrfToken } from "../middlewares/csrf.middleware.js";
import {
  deleteRateLimiter,
  imagekitUploadRateLimiter,
} from "../middlewares/rateLimiter.middleware.js";
import { requireAdmin } from "../middlewares/role.middleware.js";
import { MAX_IMAGE_UPLOAD_BYTES } from "../utils/imageValidation.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_UPLOAD_BYTES },
});

export const mediaRouter = Router();

mediaRouter.use(authenticate, requireAdmin);

mediaRouter.get("/", listMedia);
mediaRouter.get("/auth", getMediaAuth);
mediaRouter.post(
  "/upload",
  verifyCsrfToken,
  imagekitUploadRateLimiter,
  upload.single("file"),
  uploadMedia,
);
mediaRouter.delete(
  "/:fileId",
  verifyCsrfToken,
  deleteRateLimiter,
  deleteMedia,
);
