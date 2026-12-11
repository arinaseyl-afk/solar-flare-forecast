# Solara — Solar Activity Explorer

A no-build, responsive solar-flare learning app made with HTML, CSS, and vanilla JavaScript. It includes a historical activity chart, an interactive educational outlook, an animated flare illustration, and a built-in solar science guide.

## Run it

Open `index.html` in a modern browser, or serve this directory locally:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## What the outlook means

The chart uses annual mean sunspot numbers for 2019–2024 during Solar Cycle 25. The activity slider and time-window selector adjust a simple 0–100 **activity index** using the latest historical annual value as context. It is intentionally not presented as a probability, and it is not trained on flare-event records. Sunspot averages are only a broad proxy for solar activity; they cannot predict individual flares or replace active-region observations.

The guide is a small, rule-based question-and-answer feature that runs entirely in the browser. It is not a generative AI model and does not send questions to a service.

## Data and science

- Sunspot data: [SILSO World Data Center — Sunspot Number](https://www.sidc.be/SILSO/datafiles), Royal Observatory of Belgium. The plotted annual means are 3.6, 8.8, 29.6, 83.0, 125.8, and 154.7 for 2019–2024, respectively.
- Current space-weather information: [NOAA Space Weather Prediction Center](https://www.swpc.noaa.gov/).
- Flare overview: [NOAA SWPC — Solar Flares and Radio Blackouts](https://www.swpc.noaa.gov/phenomena/solar-flares-radio-blackouts).

This is an educational visualization, not an operational forecast or alert. For current conditions, consult NOAA SWPC.
