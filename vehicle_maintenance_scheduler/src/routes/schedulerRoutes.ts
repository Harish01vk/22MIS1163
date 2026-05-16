import express from "express";
import { generateSchedule } from "../services/schedulerService";

const router = express.Router();

const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJoYXJpc2gubTIwMjJhQHZpdHN0dWRlbnQuYWMuaW4iLCJleHAiOjE3Nzg5MzI3MjAsImlhdCI6MTc3ODkzMTgyMCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6IjJiYTA3NTBmLTE4ZGQtNDVmMy1iNDI2LWFlMmU3YjUzZGI5MyIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6ImhhcmlzaCBtIiwic3ViIjoiZDBjMzEyM2MtYzgwOC00YzI3LWE0ZWEtOTZiZDQ4ZjkyNWFjIn0sImVtYWlsIjoiaGFyaXNoLm0yMDIyYUB2aXRzdHVkZW50LmFjLmluIiwibmFtZSI6ImhhcmlzaCBtIiwicm9sbE5vIjoiMjJtaXMxMTYzIiwiYWNjZXNzQ29kZSI6IlNmRnVXZyIsImNsaWVudElEIjoiZDBjMzEyM2MtYzgwOC00YzI3LWE0ZWEtOTZiZDQ4ZjkyNWFjIiwiY2xpZW50U2VjcmV0Ijoickpac1hCVUhRaHNUdGVaaCJ9.NmLH40-QmRRFPxX49Nw2Qck1bXze1NJRdIhjDzPgoMY";

router.get("/schedule/:depotId", async (req, res) => {
  try {
    const depotId = Number(req.params.depotId);

    const result = await generateSchedule(
      depotId,
      TOKEN
    );

    res.status(200).json(result);
  } catch (error: any) {
    res.status(500).json({
      error: error.message
    });
  }
});

export default router;