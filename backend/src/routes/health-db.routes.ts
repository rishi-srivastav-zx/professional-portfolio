import { Router } from "express";
import { getDatabaseHealth } from "../controllers/health-db.controller.js";

const healthDbRouter = Router();

healthDbRouter.get("/", getDatabaseHealth);

export { healthDbRouter };
