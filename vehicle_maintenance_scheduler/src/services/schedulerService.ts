import { fetchDepots } from "./depotService";
import { fetchVehicles } from "./vehicleService";
import { knapsack } from "../utils/knapsack";

type ScheduleResult = {
  depotId: number;
  mechanicHours: number;
  totalImpact: number;
  selectedVehicles: any[];
};

export async function generateSchedule(
  depotId: number,
  token: string
): Promise<ScheduleResult> {
  const depots = await fetchDepots(token);

  const depot = depots.find(
    (d: any) => d.ID === depotId
  );

  if (!depot) {
    throw new Error("Depot not found");
  }

  const vehicles = await fetchVehicles(token);

  const result = knapsack(
    vehicles,
    depot.MechanicHours
  );

  return {
    depotId: depot.ID,
    mechanicHours: depot.MechanicHours,
    totalImpact: result.totalImpact,
    selectedVehicles: result.selectedVehicles
  };
}