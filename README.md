# ⚡ Smart Energy Prediction System Using AC/DC Power Measurement & XGBoost AI Model

[![Netlify Deploy Ready](https://img.shields.io/badge/Netlify-Host%20Ready-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://netlify.com)
[![XGBoost Machine Learning](https://img.shields.io/badge/AI%2FML-XGBoost%20Regressor-8B5CF6?style=for-the-badge&logo=python&logoColor=white)](#xgboost-ai-model)
[![PWA Ready](https://img.shields.io/badge/PWA-Mobile%20Ready-38BDF8?style=for-the-badge&logo=pwa&logoColor=white)](#mobile-phone--cross-device-support)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](#license)

An intelligent real-time energy monitoring, anomaly detection, and forecasting web application designed for mobile phones, tablets, and desktop computers.

---

## 📋 Abstract

The increasing demand for electricity in residential and commercial environments requires efficient energy monitoring and management systems. Traditional energy meters only display current electricity consumption and do not provide future energy predictions or intelligent usage analysis.

This project implements a **Smart Energy Prediction System** that monitors both **AC** and **DC** electrical devices using dedicated power measurement channels. AC appliances such as TVs, fans, air conditioners, and refrigerators are monitored using an AC energy meter, while DC devices such as smartphones, laptops, and USB-C powered devices are monitored using a DC USB-C power meter.

The measured electrical parameters—including voltage, current, power, power factor, and energy consumption—are collected and processed using a client-side **XGBoost Machine Learning Model** to predict future electricity consumption patterns, estimate monthly bills, generate high usage alerts, and export detailed energy audit reports.

---

## 🚀 Key Features

- 🔌 **Dual AC & DC Telemetry Measurement**: Real-time voltage (230V AC Mains & 5V-28V DC USB PD), current (A), active power (W), power factor (0.94), and energy (kWh / Wh).
- 🧠 **Browser-Based XGBoost Regressor AI Engine**:
  - In-browser Gradient Boosted Decision Trees (GBDT) regression engine for zero-latency training and inference.
  - Model hyperparameter tuning sliders (Estimators, Tree Depth, Learning Rate, Tariff Rate).
  - Diagnostic metrics evaluation ($R^2$ Score, RMSE, MAE).
- 🌳 **Interactive Decision Tree SVG Visualizer**: Visualizes root node split conditions, sample counts per split node, left/right branch decisions, and leaf output weights.
- 📊 **Feature Importance Ranking**: Ranks feature contributions (AC Power vs Hour of Day vs DC Power vs Temperature).
- 🚨 **Real-Time Anomaly & Threshold Alerts**: Toast notifications for over-power spikes, low power factor loss, voltage dips, and AI pattern deviations with actionable energy saving tips.
- 📱 **Mobile Phone & Cross-Device Support**: Mobile PWA manifest support ("Add to Home Screen") and fixed touch bottom navigation bar.
- 📄 **Export & Audit Reports**: One-click **CSV telemetry log export** and printable **PDF Energy Audit Report**.
- ☁️ **Netlify Host Ready**: Zero server dependencies; 100% compatible with static hosting on Netlify.

---

## 📸 Visual Proof & Screenshots

**Live Telemetry Dashboard (AC & DC Dual Measurement)**
![Live Dashboard Meters](docs/screenshots/dashboard_live_meters.png)

**XGBoost AI Studio & Interactive Decision Tree**
![XGBoost AI Studio & Decision Tree](docs/screenshots/xgboost_studio_results.png)

**Energy Analytics & Machine Learning Forecast**
![Energy Analytics & Forecast](docs/screenshots/analytics_forecast_chart.png)

---

## 🔄 System Workflow

```
                   Smart Energy Prediction System

        AC Appliances                 DC Devices
      (TV, AC, Fan, etc.)       (Phone, Laptop, USB-C)

              │                         │
      AC Energy Meter          USB-C/DC Power Meter
     (230V AC Mains)            (USB PD 5V-28V)

              │                         │
              └──────────┬──────────────┘
                         │
                  Data Collection
                         │
                         ▼
             Real-Time Telemetry Stream
                         │
                         ▼
              Mobile App / Web Dashboard
                         │
                         ▼
              Historical Energy Database
                         │
                         ▼
                XGBoost AI Model
                         │
                         ▼
          Electricity Consumption Prediction
                         │
        ┌────────────────────────────┐
        │ Future 24h Energy Usage     │
        │ Monthly Bill Prediction     │
        │ Anomaly & Overload Alerts   │
        │ PDF & CSV Audit Reports     │
        └────────────────────────────┘
```

---

## 🛠 Tech Stack

- **Frontend**: HTML5, Vanilla CSS3 (Glassmorphism, Cyberpunk Slate & Neon accents), Vanilla JavaScript ES6+.
- **Data Visualization**: High-performance 60fps HTML5 Canvas Gauges, Waveform Oscilloscope, Donut Charts, and SVG Decision Tree Visualizer.
- **Machine Learning**: Custom TypeScript/JS Gradient Boosted Regression Trees (XGBoost Engine).
- **Deployment & PWA**: Netlify configuration (`netlify.toml`) & Web App Manifest (`manifest.json`).

---

## 📁 Project Directory Structure

```
smart-energy-prediction-system/
├── netlify.toml          # Netlify hosting configuration & rewrite rules
├── manifest.json         # Web App Manifest for Mobile PWA
├── index.html            # Main responsive Single Page Application entrypoint
├── .gitignore            # Git ignore file
├── README.md             # Project documentation
├── css/
│   ├── style.css         # Glassmorphic design tokens and base styles
│   ├── dashboard.css     # Telemetry gauges, sine wave box, and appliance cards
│   ├── xgboost.css       # Decision tree visualizer and hyperparameter sliders
│   └── mobile.css        # Mobile viewport responsive styles & touch nav bar
└── js/
    ├── telemetry.js      # Dual AC & DC hardware meter signal generator
    ├── xgboost-engine.js  # XGBoost machine learning algorithm & SVG renderer
    ├── charts.js         # Canvas gauges, oscilloscope, and 24h forecast charts
    ├── alerts.js         # Anomaly detector & notification log manager
    ├── storage.js        # LocalStorage manager & CSV export/import
    ├── pdf-exporter.js   # PDF Energy Audit report builder
    └── app.js            # Main application controller & event handlers
```

---

## 🚦 Quick Start Guide

### Running Locally
No installation or node build step required! Simply clone and open `index.html` in any web browser:

```bash
git clone https://github.com/kishoresivakumar79-ai/smart-energy-prediction-system.git
cd smart-energy-prediction-system
```

Open `index.html` directly or serve using any static web server.

---

## ☁️ Deploying to Netlify

1. Fork or push this repository to your GitHub account: `https://github.com/kishoresivakumar79-ai/smart-energy-prediction-system`.
2. Go to **[Netlify Dashboard](https://app.netlify.com/)** and click **Add new site > Import an existing project**.
3. Select your GitHub repository.
4. Leave **Build command** empty and set **Publish directory** to `.`.
5. Click **Deploy Site**!

---

## 📜 License

This project is open-source and available under the **MIT License**.
