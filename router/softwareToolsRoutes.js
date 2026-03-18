import express from "express";
import { 
  addNewTool,
  deleteTool,
  getAllTools,
  
} from "../controller/softwareToolsController.js";
import { isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.post("/add", isAuthenticated, addNewTool);
router.delete("/delete/:id", isAuthenticated, deleteTool);
router.get("/getAll", getAllTools);

export default router;