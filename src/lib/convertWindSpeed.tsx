export function convertWindSpeed(speedInMeterPerSecond: number): string {
  const speedInKilometersPerHour = speedInMeterPerSecond * 3.6;
  return `${speedInKilometersPerHour.toFixed(0)}km/h`;
}
