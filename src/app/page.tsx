"use client";

import Container from "@/components/Container";
import NavBar from "@/components/Navbar";
import WeatherDetails from "@/components/WeatherDetails";
import WeatherIcon from "@/components/WeatherIcon";
import { convertKelvinToCelsius } from "@/lib/convertKelvinToCelsius";
import { getDayOrNightIcon } from "@/lib/getDayOrNightIcon";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { format, fromUnixTime, parseISO } from "date-fns";
import { WiDegrees } from "react-icons/wi";
import { metersToKilometers } from "@/lib/metersToKilometers";
import { convertWindSpeed } from "@/lib/convertWindSpeed";
import ForecastWeatherDetail from "@/components/ForecastWeatherDetail";
import { useAtom } from "jotai";
import { loadingCityAtom, placeAtom } from "./atom";
import { useEffect } from "react";

// 1. Root Response Interface
export interface WeatherData {
  cod: string;
  message: number | string; // Can be a status code or message depending on API version
  cnt: number;
  list: ForecastItem[];
  city: City;
}

// 2. City Information
export interface City {
  id: number;
  name: string;
  coord: Coordinates;
  country: string;
  population: number;
  timezone: number;
  sunrise: number;
  sunset: number;
}

export interface Coordinates {
  lat: number;
  lon: number;
}

// 3. Individual Forecast Items
export interface ForecastItem {
  dt: number; // Unix timestamp
  main: MainWeatherData;
  weather: WeatherDescription[];
  clouds: Clouds;
  wind: Wind;
  visibility: number;
  pop: number; // Probability of precipitation
  sys: Sys;
  dt_txt: string; // Date as text string
}

// 4. Sub-components
export interface MainWeatherData {
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  pressure: number;
  sea_level: number;
  grnd_level: number;
  humidity: number;
  temp_kf: number;
}

export interface WeatherDescription {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface Clouds {
  all: number; // Cloudiness, %
}

export interface Wind {
  speed: number;
  deg: number;
  gust?: number; // Optional as it acts as an additional parameter
}

export interface Sys {
  pod: string; // Part of the day (n - night, d - day)
}

//https://api.openweathermap.org/data/2.5/forecast?q=pune&appid=519c32f7b83c4a7cad7be1f1c9d24043&cnt=56
export default function Home() {
  const [place, setPlace] = useAtom(placeAtom);

  const [loadingCity] = useAtom(loadingCityAtom);

  const { isLoading, error, data, refetch } = useQuery<WeatherData>({
    queryKey: ["repoData"],
    queryFn: async () => {
      const { data } = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?q=${place}&appid=${process.env.NEXT_PUBLIC_WEATHER_KEY}&cnt=56`
      );
      return data;
    },
  });

  useEffect(() => {
    refetch();
  }, [place, refetch]);

  const firstData = data?.list[0];

  console.log("data", data);

  const uniqueDates = [
    ...new Set(
      data?.list.map(
        (entry) => new Date(entry.dt * 1000).toISOString().split("T")[0]
      )
    ),
  ];

  // filtering data to get the first entry after 6 AM for each unique data
  const firstDataForEachDate = uniqueDates.map((date) => {
    return data?.list.find((entry) => {
      const entryDate = new Date(entry.dt * 1000).toISOString().split("T")[0];
      const entryTime = new Date(entry.dt * 1000).getHours();
      return entryDate === date && entryTime >= 6;
    });
  });

  if (isLoading)
    return (
      <div className="flex items-center min-h-screen justify-center">
        <p className="animate-bounce">Loading ...</p>
      </div>
    );
  return (
    <div className="flex flex-col bg-gray-100 min-h-screen gap-4">
      <NavBar location={data?.city.name} />
      <main className="px-3 max-w-7xl mx-auto flex flex-col gap-9 pb-10 pt-4 w-full ">
        {/* today data */}
        {loadingCity ? (
          <SkeletonLoading />
        ) : (
          <>
            <section>
              <div className="space-x-2">
                <h2 className="flex gap-1 text-2xl items-end">
                  <p>{format(parseISO(firstData?.dt_txt ?? " "), "EEEE")}</p>
                  <p className="text-lg">
                    {format(parseISO(firstData?.dt_txt ?? " "), "dd.MM.yyyy")}
                  </p>
                </h2>
                <Container className="gap-10 px-6 items-center ">
                  <div className="flex flex-col px-4">
                    <span className="text-5xl">
                      {convertKelvinToCelsius(firstData?.main.temp ?? 296.37)}°
                    </span>
                    <p className="text-xs space-x-1 whitespace-nowrap">
                      <span>Feels like</span>
                      <span>
                        {convertKelvinToCelsius(
                          firstData?.main.feels_like ?? 0
                        )}
                        °
                      </span>
                    </p>
                    <p className="text-xs space-x-2">
                      <span>
                        {convertKelvinToCelsius(firstData?.main.temp_min ?? 0)}
                        °↓
                      </span>
                      <span>
                        {convertKelvinToCelsius(firstData?.main.temp_max ?? 0)}
                        °↑
                      </span>
                    </p>
                  </div>

                  {/* time and weather icon */}
                  <div className="flex gap-10 sm:gap-16 overflow-x-auto w-full justify-between">
                    {data?.list.map((d, i) => (
                      <div
                        key={i}
                        className="flex flex-col justify-between gap-2 items-center text-xs font-semibold"
                      >
                        <p className="whitespace-nowrap">
                          {format(parseISO(d.dt_txt), "h:mm a")}
                        </p>
                        {/* <WeatherIcon iconName={d.weather[0].icon} /> */}
                        <WeatherIcon
                          iconName={getDayOrNightIcon(
                            d.weather[0].icon,
                            d.dt_txt
                          )}
                        />
                        <p>{convertKelvinToCelsius(d?.main.temp ?? 0)}°</p>
                      </div>
                    ))}
                  </div>
                </Container>
              </div>

              <div className=" flex gap-4">
                {/* left */}
                <Container className=" w-fit justify-center flex-col px-4 items-center">
                  <p className=" capitalize text-center">
                    {firstData?.weather[0].description}{" "}
                  </p>
                  <WeatherIcon
                    iconName={getDayOrNightIcon(
                      firstData?.weather[0].icon ?? "",
                      firstData?.dt_txt ?? ""
                    )}
                  />
                </Container>
                <Container className="bg-yellow-300/80 px-6 gap-4 justify-between overflow-x-auto">
                  <WeatherDetails
                    visability={metersToKilometers(
                      firstData?.visibility ?? 10000
                    )}
                    airPressure={`${firstData?.main.pressure} hPa`}
                    humidity={`${firstData?.main.humidity} %`}
                    sunrise={format(
                      fromUnixTime(data?.city.sunrise ?? 1702949452),
                      "H:mm"
                    )}
                    sunset={format(
                      fromUnixTime(data?.city.sunset ?? 1702949452),
                      "H:mm"
                    )}
                    windSpeed={convertWindSpeed(firstData?.wind.speed ?? 1.64)}
                  />
                </Container>
                {/* right */}
              </div>
            </section>

            {/* 7 day forcast data */}
            <section className="flex w-full flex-col gap-4">
              <p className="text-2xl">Forcast (7 days)</p>
              {firstDataForEachDate.map((d, i) => (
                <ForecastWeatherDetail
                  key={i}
                  description={d?.weather[0].description ?? ""}
                  weatherIcon={d?.weather[0].icon ?? "01d"}
                  date={d?.dt_txt ? format(parseISO(d.dt_txt), "dd.MM") : ""}
                  day={d?.dt_txt ? format(parseISO(d.dt_txt), "EEEE") : ""}
                  feels_like={d?.main.feels_like ?? 0}
                  temp={d?.main.temp ?? 0}
                  temp_min={d?.main.temp_min ?? 0}
                  temp_max={d?.main.temp_max ?? 0}
                  airPressure={`${d?.main.pressure} hPa`}
                  humidity={`${d?.main.humidity}%`}
                  visability={`${metersToKilometers(d?.visibility ?? 10000)}`}
                  windSpeed={`${convertWindSpeed(d?.wind.speed ?? 1.64)}`}
                  sunrise={format(
                    fromUnixTime(data?.city.sunrise ?? 1702949452),
                    "H:mm"
                  )}
                  sunset={format(
                    fromUnixTime(data?.city.sunset ?? 1702949452),
                    "H:mm"
                  )}
                />
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

function SkeletonLoading() {
  return (
    <main className="px-3 max-w-7xl mx-auto flex flex-col gap-9 pb-10 pt-4 animate-pulse">
      {/* today data */}
      <section className="space-x-4">
        <div className="space-x-2">
          {/* header skeleton */}
          <div className="flex gap-2 items-end">
            <div className="h-6 w-28 bg-gray-300 rounded"></div>
            <div className="h-4 w-24 bg-gray-300 rounded"></div>
          </div>

          {/* main row */}
          <div className="flex items-center gap-10 px-6">
            {/* left temp block */}
            <div className="flex flex-col px-4 gap-2">
              <div className="h-10 w-20 bg-gray-300 rounded"></div>
              <div className="h-3 w-24 bg-gray-300 rounded"></div>
              <div className="h-3 w-28 bg-gray-300 rounded"></div>
            </div>

            {/* hourly scroll block */}
            <div className="flex gap-10 sm:gap-16 overflow-x-auto w-full">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex flex-col justify-between gap-2 items-center text-xs"
                >
                  <div className="h-3 w-12 bg-gray-300 rounded"></div>
                  <div className="h-8 w-8 bg-gray-300 rounded-full"></div>
                  <div className="h-3 w-10 bg-gray-300 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* middle section */}
        <div className="flex gap-4 mt-4">
          {/* left: description + icon */}
          <div className="w-fit flex flex-col items-center px-4 gap-3">
            <div className="h-4 w-24 bg-gray-300 rounded"></div>
            <div className="h-12 w-12 bg-gray-300 rounded-full"></div>
          </div>

          {/* details */}
          <div className="px-6 gap-4 flex justify-between w-full bg-gray-200 rounded-lg p-4 overflow-auto">
            <div className="flex flex-col gap-3 w-full">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-4 w-40 bg-gray-300 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7 day forecast */}
      <section className="flex w-full flex-col gap-4">
        <p className="text-2xl">Forecast (7 days)</p>

        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className="flex justify-between items-center w-full bg-gray-200 rounded-lg p-4"
          >
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 bg-gray-300 rounded-full"></div>
              <div className="flex flex-col gap-2">
                <div className="h-4 w-20 bg-gray-300 rounded"></div>
                <div className="h-3 w-32 bg-gray-300 rounded"></div>
              </div>
            </div>

            <div className="h-6 w-16 bg-gray-300 rounded"></div>
          </div>
        ))}
      </section>
    </main>
  );
}
