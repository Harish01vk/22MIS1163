import express from "express";
import schedulerRoutes from "./routes/schedulerRoutes";

const app = express();

app.use(express.json());

app.use("/", schedulerRoutes);

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});