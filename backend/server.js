import express from "express";
import cors from "cors";
import { config as dotenvConfig } from "dotenv";
import workflowRouter from "./routes/workflow.js";

dotenvConfig();

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use("/api/workflow", workflowRouter);

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
