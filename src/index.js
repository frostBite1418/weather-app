import "./styles.css";

function TemperatureScale() {
  let temperature = "°F";

  const changeTemperature = () => {
    temperature = temperature === "°C" ? "°F" : "°C";
  };

  const getTemperature = () => temperature;

  const getCelsius = (fahrenheit) => {
    return ((fahrenheit - 32) / 1.8).toFixed(1);
  };

  return {
    changeTemperature,
    getTemperature,
    getCelsius,
  };
}

function PlayWeather() {
  const searchInput = document.querySelector('input[type="text"]');
  const toggleInput = document.querySelector('input[type="checkbox"]');
  const form = document.querySelector("form");
  const temperatureScale = new TemperatureScale();

  function enterKeyIsUsed(event) {
    if (event.key === "Enter") {
      return true;
    }
    return false;
  }

  function extractSearchInput() {
    return searchInput.value;
  }

  function resetForm() {
    form.reset();
  }

  async function getWeather(location) {
    const baseUrl =
      "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/";
    const api = "?key=TJNVRHLYQMMCJJJTDAGV5H246";
    const url = baseUrl + location + api;

    try {
      const weatherData = await fetch(url);
      if (!weatherData.ok) {
        throw new Error(`HTTP error! status: ${weatherData.status}`);
      }
      const weatherJson = await weatherData.json();

      return weatherJson;
    } catch (error) {
      const errorJson = {
        address: "Search Not Found",
        days: [
          {
            windspeed: 0,
            temp: 0,
            feelslike: 0,
            icon: "none",
          },
        ],
      };

      return errorJson;
    }
  }

  async function updateDOM(data) {
    const dataJson = await data;
    const location = document.querySelector(".location");
    const temperature = document.querySelector(".temperature");
    const image = document.querySelector("img");
    const feelsLike = document.querySelector(".feels-like");
    const windSpeed = document.querySelector(".wind-speed");
    const humidity = document.querySelector(".humidity");

    const unit = temperatureScale.getTemperature();

    location.textContent = dataJson.address;
    windSpeed.textContent =
      "Wind: " + dataJson["days"][0]["windspeed"] + " MPH";
    humidity.textContent = "Humidity: " + dataJson["days"][0]["humidity"] + "%";

    if (unit === "°F") {
      temperature.textContent = dataJson["days"][0]["temp"] + " " + unit;
      feelsLike.textContent =
        "Feels like: " + dataJson["days"][0]["feelslike"] + " " + unit;
    } else {
      const temperatureCelsius = temperatureScale.getCelsius(
        dataJson["days"][0]["temp"]
      );
      const feelsLikeCelsius = temperatureScale.getCelsius(
        dataJson["days"][0]["feelslike"]
      );
      temperature.textContent = temperatureCelsius + " " + unit;
      feelsLike.textContent = "Feels like: " + feelsLikeCelsius + " " + unit;
    }

    // image
    const icon = dataJson["days"][0]["icon"];
    const loadImage = async (imageName) => {
      try {
        const imageModule = await import(
          /* webpackMode: "lazy-once" */ `./img/${imageName}.svg`
        );
        return imageModule.default;
      } catch (error) {
        console.error("Failed to load image:", error);
        return null;
      }
    };

    loadImage(icon).then((src) => {
      if (src) {
        image.src = src;
      }
    });
  }

  function displayWeather() {
    const location = extractSearchInput();
    resetForm();
    const weatherJson = getWeather(location);
    updateDOM(weatherJson);
  }

  toggleInput.addEventListener("click", () => {
    temperatureScale.changeTemperature();
    const location = document.querySelector(".location");

    searchInput.value = location.textContent;
    displayWeather();
  });

  searchInput.addEventListener("keydown", (event) => {
    if (enterKeyIsUsed(event)) {
      displayWeather();
      event.preventDefault();
    }
  });

  // initialize the content
  searchInput.value = "Manila";
  displayWeather();
}

const playWeather = new PlayWeather();
