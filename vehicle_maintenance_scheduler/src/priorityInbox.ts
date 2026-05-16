import axios from "axios";

interface Notification {
  ID: string;
  Type: string;
  Message: string;
  Timestamp: string;
}

const API_URL =
  "http://4.224.186.213/evaluation-service/notifications";

const AUTH_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJoYXJpc2gubTIwMjJhQHZpdHN0dWRlbnQuYWMuaW4iLCJleHAiOjE3Nzg5MzM3MjYsImlhdCI6MTc3ODkzMjgyNiwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6IjY0MjczZjc0LTcxZmMtNGZiMS05NDNlLTcwMzBiMDY4YzM1MCIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6ImhhcmlzaCBtIiwic3ViIjoiZDBjMzEyM2MtYzgwOC00YzI3LWE0ZWEtOTZiZDQ4ZjkyNWFjIn0sImVtYWlsIjoiaGFyaXNoLm0yMDIyYUB2aXRzdHVkZW50LmFjLmluIiwibmFtZSI6ImhhcmlzaCBtIiwicm9sbE5vIjoiMjJtaXMxMTYzIiwiYWNjZXNzQ29kZSI6IlNmRnVXZyIsImNsaWVudElEIjoiZDBjMzEyM2MtYzgwOC00YzI3LWE0ZWEtOTZiZDQ4ZjkyNWFjIiwiY2xpZW50U2VjcmV0Ijoickpac1hCVUhRaHNUdGVaaCJ9.-tQB3w48AKERQMclDb5qddYhZUXr3yEkr1aDWJdxJpM";

function getWeight(type: string): number {

  switch (type) {

    case "Placement":
      return 3;

    case "Result":
      return 2;

    case "Event":
      return 1;

    default:
      return 0;
  }
}

async function fetchNotifications() {

  try {

    const response = await axios.get(API_URL, {

      headers: {
        Authorization: `Bearer ${AUTH_TOKEN}`
      }
    });

    const notifications: Notification[] =
      response.data.notifications;

    const sortedNotifications =
      notifications.sort((a, b) => {

        const scoreA =
          getWeight(a.Type) +
          new Date(a.Timestamp).getTime();

        const scoreB =
          getWeight(b.Type) +
          new Date(b.Timestamp).getTime();

        return scoreB - scoreA;
      });

    const top10 =
      sortedNotifications.slice(0, 10);

    console.log("\nTOP 10 PRIORITY NOTIFICATIONS\n");

    console.table(top10);

  } catch (error: any) {

    console.log(error.response?.data || error.message);
  }
}

fetchNotifications();