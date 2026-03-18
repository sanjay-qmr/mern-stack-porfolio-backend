import express from 'express';
import dotenv from 'dotenv'
import cors from 'cors'
import cookieParser from 'cookie-parser';
import fileUpload from 'express-fileupload';
import dbConnection from './database/dbConnection.js';
import { errorMiddleware } from './middlewares/error.js';
import messageRoutes from './router/messageRoutes.js';
import userRoutes from './router/userRoutes.js';
import timelineRoutes from "./router/timelineRoutes.js";
import softwareToolsRoutes from "./router/softwareToolsRoutes.js";
import skillsRoutes from "./router/skillsRoutes.js";
import projectRoutes from "./router/projectRoutes.js";

const app = express();
dotenv.config({path: "./config/config.env"})


app.use(
  cors({
    origin: [process.env.PORTFOLIO_URL, process.env.DASHBOARD_URL],
    methods: ["GET", "POST", "DELETE", "PUT"],
    credentials: true,

  })
);

app.use(cookieParser());
app.use(express.json()); // to parse the data
app.use(express.urlencoded({extended: true}));

app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/tmp/",
  })
);

app.use("/api/v1/message", messageRoutes);
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/timeline", timelineRoutes);
app.use("/api/v1/softwaretools", softwareToolsRoutes);
app.use("/api/v1/skills", skillsRoutes);
app.use("/api/v1/projects", projectRoutes);

dbConnection();
app.use(errorMiddleware);

export default app;