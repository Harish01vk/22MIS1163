interface Vehicle {
  TaskID: string;
  Duration: number;
  Impact: number;
}

export function knapsack(
  vehicles: Vehicle[],
  maxHours: number
) {
  const n = vehicles.length;

  const dp: number[][] = Array.from(
    { length: n + 1 },
    () => Array(maxHours + 1).fill(0)
  );

  for (let i = 1; i <= n; i++) {
    const vehicle = vehicles[i - 1]!;
    const prevRow = dp[i - 1]!;
    const currRow = dp[i]!;

    for (let w = 0; w <= maxHours; w++) {
      if (vehicle.Duration <= w) {
        currRow[w] = Math.max(
          vehicle.Impact + prevRow[w - vehicle.Duration]!,
          prevRow[w]!
        );
      } else {
        currRow[w] = prevRow[w]!;
      }
    }
  }

  let w = maxHours;
  const selectedVehicles: Vehicle[] = [];

  for (let i = n; i > 0; i--) {
    const prevRow = dp[i - 1]!;
    const currRow = dp[i]!;

    const v = vehicles[i - 1]!;
    if (currRow[w] !== prevRow[w]) {
      selectedVehicles.push(v);
      w -= v.Duration;
    }
  }

  return {
    totalImpact: dp[n]![maxHours]!,
    selectedVehicles
  };
}