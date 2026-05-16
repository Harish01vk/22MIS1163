import axios from "axios";

const DEPOT_URL =
  "http://4.224.186.213/evaluation-service/depots";

export async function fetchDepots(token: string) {
  const response = await axios.get(DEPOT_URL, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return response.data.depots;
}