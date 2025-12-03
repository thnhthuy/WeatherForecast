export function convertKelvinToCelsius(tempInKelvin: number): number {
  const tempInCelius = tempInKelvin - 273.15;
  return Math.floor(tempInCelius);
}
