# Urban Heat Island Detection
### Measuring the impact of urbanization on ground surface temperature in Orlando, Florida (2002–2023)

---

## Overview

This project uses NASA Landsat satellite imagery to measure how Orlando's rapid urban expansion over the past two decades has affected local ground surface temperatures and vegetation coverage. By comparing satellite data from 2002 and 2023, the project quantifies the urban heat island effect — the phenomenon where cities become significantly hotter than surrounding rural areas due to the replacement of natural land cover with pavement, buildings, and other heat-absorbing surfaces.

The results are visualized in an interactive web application built with React and Leaflet, allowing users to explore temperature and vegetation change across the Orlando metro area at 30-meter resolution.

---

## Key Findings

| Metric | Result |
|---|---|
| Median ground temperature increase | **+4.7°C** |
| Maximum temperature increase (hottest areas) | **+8.2°C** |
| Minimum temperature increase (coolest areas) | **+2.3°C** |
| Median vegetation change | +0.020 (approximately stable) |
| Areas of significant vegetation loss | -0.082 NDVI |

The temperature increase was consistent across the entire city — every part of the Orlando metro area warmed by at least 2°C, with the greatest increases concentrated in the northwest corridor around Apopka, Zellwood, and Tangerine where suburban development expanded most aggressively during the study period.

Notably, median vegetation coverage remained approximately stable despite the dramatic temperature increase. This suggests that the *type* of land cover matters more than the *amount* — replacing natural wetlands and forest with manicured lawns and impervious surfaces drives urban heat even when overall greenery metrics appear unchanged.

---

## Methodology

### Data Sources
- **NASA Landsat 7 (2002)** — multispectral satellite imagery at 30m resolution, accessed via Google Earth Engine
- **NASA Landsat 8 (2023)** — multispectral satellite imagery at 30m resolution, accessed via Google Earth Engine
- **OpenStreetMap** — basemap tiles for the web application

### Data Processing
1. **Image collection** — filtered Landsat archives by geographic bounds, date range, and cloud cover percentage
2. **Cloud masking** — applied per-pixel quality masking using the QA_PIXEL band to remove cloud and cloud shadow contamination before averaging
3. **NDVI calculation** — computed Normalized Difference Vegetation Index using red (SR_B3/SR_B4) and near-infrared (SR_B4/SR_B5) bands
4. **LST calculation** — derived Land Surface Temperature from the thermal infrared band (ST_B6/ST_B10) using NASA's published scale factors, converting raw digital numbers to Celsius
5. **Change detection** — subtracted 2002 values from 2023 values to produce change maps for both NDVI and LST
6. **Export** — exported results as GeoTIFF files at native 30m resolution in EPSG:4326

### Data Challenges
- **Limited clean imagery for early 2000s:** Florida's persistent summer cloud cover made finding low-cloud images difficult. The original plan to use 2000 as the baseline year was abandoned after finding only 2 usable summer images with up to 18% cloud cover, which produced unreliable temperature values. 2002 was selected as the baseline year with 7 clean images available across the full calendar year.
- **Landsat 7 SLC failure:** In May 2003, a hardware failure on Landsat 7 caused permanent striped data gaps in all subsequent images. Using 2002 data avoids this issue entirely.
- **Inter-sensor calibration:** Comparing Landsat 7 (2002) to Landsat 8 (2023) introduces minor inter-sensor differences. NASA's Level-2 surface reflectance products apply cross-calibration corrections to mitigate this.

---

## Project Structure

```
urban-heat-island/
├── urban-heat-island-detection.ipynb   # Google Colab data pipeline
├── urban-heat-island/                  # Vite + React web application
│   ├── public/
│   │   └── data/                       # GeoTIFF files (not tracked in git)
│   ├── src/
│   │   └── App.jsx                     # Main application component
│   ├── package.json
│   └── vite.config.js
├── DEVLOG.md                           # Full technical development log
├── README.md                           # This file
└── LICENSE
```

---

## Running the Project

### Data Pipeline (Google Colab)
1. Create a [Google Earth Engine](https://earthengine.google.com) noncommercial account
2. Create a Google Cloud project and link it to Earth Engine
3. Open `urban-heat-island-detection.ipynb` in Google Colab
4. Run all cells in order — exported GeoTIFFs will appear in a folder called `orlando_heat_island` in your Google Drive
5. Download the GeoTIFF files and place them in `urban-heat-island/public/data/`

### Web Application
```bash
cd urban-heat-island
npm install
npm run dev
```

The app will be available at `http://localhost:5173`

---

## Tech Stack

| Tool | Purpose |
|---|---|
| Google Earth Engine | Satellite image retrieval and processing |
| Python / Google Colab | Data pipeline |
| NASA Landsat 7 & 8 | Satellite imagery source |
| Vite + React | Frontend framework |
| Leaflet + react-leaflet | Interactive map rendering |
| georaster + georaster-layer-for-leaflet | GeoTIFF parsing and display |
| OpenStreetMap | Basemap tiles |

---

## Limitations

- All 2002 baseline images are from winter and spring months due to summer cloud cover. Full-year averaging was used for both periods to ensure seasonal consistency.
- At 30m resolution, fine-grained neighborhood-level analysis is limited. Higher resolution data (Sentinel-2 at 10m) could provide more detail but does not extend back to 2002.
- The study area is defined by a bounding rectangle rather than administrative boundaries, so some pixels near the edges fall outside the Orlando metro area.

---

## Future Work

- Expand analysis to other Florida cities (Tampa, Miami, Jacksonville) for comparative study
- Incorporate US Census population density data to analyze whether heat disproportionately affects high-density neighborhoods
- Add a time series analysis using intermediate years (2005, 2010, 2015) to track the progression of warming
- Mask the study area to Orange County administrative boundaries for a cleaner geographic scope

---

## Data Sources & Credits

- Satellite imagery: [NASA Landsat](https://landsat.gsfc.nasa.gov/) via [Google Earth Engine](https://earthengine.google.com)
- Basemap: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- Earth Engine JavaScript API and Python client library: © Google

---

## License

MIT License — see [LICENSE](LICENSE) for details.
