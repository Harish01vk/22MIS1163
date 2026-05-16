import axios from "axios";

const VEHICLE_URL =
  "http://4.224.186.213/evaluation-service/vehicles";

export async function fetchVehicles(token: string) {
  const response = await axios.get(VEHICLE_URL, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return response.data.vehicles;
}