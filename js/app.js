/* ==========================================================================
   Main Application Controller & Event Handler
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize State and Services
  const simulator = window.telemetrySimulator;
  const xgboost = window.xgboostModel;
  const charts = window.chartRenderer;
  const alertMgr = window.alertManager;
  const storage = window.storageManager;
  const pdfExporter = window.reportExporter;

  let settings = storage.loadSettings();
  let liveTimer = null;
  let activeTabId = 'dashboardTab';

  // 2. Initial Synthetic Training of XGBoost Model
  const syntheticDataset = simulator.generateSyntheticTrainingDataset(180);
  xgboost.train(syntheticDataset);

  // 3. Tab Switcher Handler (Desktop + Mobile)
  const allTabBtns = document.querySelectorAll('.tab-btn, .mobile-nav-item');
  const allTabPanes = document.querySelectorAll('.tab-pane');

  function switchTab(targetTabId) {
    activeTabId = targetTabId;

    // Update Panes Visibility
    allTabPanes.forEach(pane => {
      if (pane.id === targetTabId) {
        pane.classList.add('active');
      } else {
        pane.classList.remove('active');
      }
    });

    // Update Nav Buttons Active State
    allTabBtns.forEach(btn => {
      if (btn.getAttribute('data-tab') === targetTabId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // If switched to XGBoost tab, render tree visualizer SVG and feature importances
    if (targetTabId === 'xgboostTab') {
      xgboost.renderTreeSvg(0);
      renderFeatureImportancesUI();
    }
  }

  allTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      if (target) switchTab(target);
    });
  });

  // 4. Render Appliance Deck Cards
  function renderApplianceDeckUI() {
    const gridEl = document.getElementById('applianceDeckGrid');
    if (!gridEl) return;

    const allItems = [...simulator.acAppliances, ...simulator.dcDevices];

    gridEl.innerHTML = allItems.map(item => `
      <div class="appliance-card ${item.active ? 'active' : ''}" data-id="${item.id}">
        <div class="appliance-info">
          <div class="appliance-icon"><i class="fa-solid ${item.icon}"></i></div>
          <div>
            <div class="appliance-name">${item.name}</div>
            <div class="appliance-power">${item.basePower}W (${item.type})</div>
          </div>
        </div>
        <div class="toggle-switch"></div>
      </div>
    `).join('');

    // Add click event listener to toggle appliance state
    document.querySelectorAll('.appliance-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-id');
        const newState = simulator.toggleAppliance(id);
        if (newState) card.classList.add('active');
        else card.classList.remove('active');
        updateDashboardUI(); // Force instant UI refresh
      });
    });

    renderDeviceRegistryLists();
  }

  function renderDeviceRegistryLists() {
    const acContainer = document.getElementById('acDeviceListContainer');
    const dcContainer = document.getElementById('dcDeviceListContainer');

    if (acContainer) {
      acContainer.innerHTML = simulator.acAppliances.map(app => `
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.75rem; background: var(--bg-input); border-radius: var(--radius-sm); margin-bottom: 0.5rem;">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <i class="fa-solid ${app.icon}" style="color: var(--color-ac); font-size: 1.2rem;"></i>
            <div>
              <div style="font-weight: 600; font-size: 0.9rem;">${app.name}</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">Voltage: 230V AC | Meter ID: #${app.id}</div>
            </div>
          </div>
          <div style="font-family: var(--font-mono); font-weight: 700; color: var(--color-cyan);">${app.basePower} W</div>
        </div>
      `).join('');
    }

    if (dcContainer) {
      dcContainer.innerHTML = simulator.dcDevices.map(dev => `
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.75rem; background: var(--bg-input); border-radius: var(--radius-sm); margin-bottom: 0.5rem;">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <i class="fa-solid ${dev.icon}" style="color: var(--color-dc); font-size: 1.2rem;"></i>
            <div>
              <div style="font-weight: 600; font-size: 0.9rem;">${dev.name}</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">Negotiated: ${dev.voltage}V USB PD | ID: #${dev.id}</div>
            </div>
          </div>
          <div style="font-family: var(--font-mono); font-weight: 700; color: var(--color-dc);">${dev.basePower} W</div>
        </div>
      `).join('');
    }
  }

  // 5. Render Feature Importance UI Bars
  function renderFeatureImportancesUI() {
    const container = document.getElementById('featureImportanceList');
    if (!container) return;

    const importances = xgboost.featureImportances;
    container.innerHTML = Object.keys(importances).map(fn => {
      const pct = importances[fn].toFixed(1);
      return `
        <div class="feature-bar-row">
          <div class="feature-name">${fn}</div>
          <div class="feature-track">
            <div class="feature-fill" style="width: ${pct}%;"></div>
          </div>
          <div class="feature-percent">${pct}%</div>
        </div>
      `;
    }).join('');
  }

  // 6. Update Diagnostics Metrics UI
  function updateDiagnosticsUI() {
    document.getElementById('metricRmse').textContent = `${xgboost.metrics.rmse} W`;
    document.getElementById('metricMae').textContent = `${xgboost.metrics.mae} W`;
    document.getElementById('metricR2').textContent = `${xgboost.metrics.r2}`;
    document.getElementById('statAiAccuracy').textContent = `R² Score: ${xgboost.metrics.r2}`;
  }

  // 7. Main Dashboard Real-Time Refresh Loop (1Hz tick)
  function updateDashboardUI() {
    const snapshot = simulator.tick();

    // Evaluate Anomalies & Thresholds
    alertMgr.evaluateTelemetry(snapshot, xgboost);

    // Update Top Stat Cards
    document.getElementById('statAcPower').textContent = `${Math.round(snapshot.ac.power)} W`;
    document.getElementById('statAcKwh').textContent = `${snapshot.ac.cumulativeKWh.toFixed(3)} kWh`;

    document.getElementById('statDcPower').textContent = `${Math.round(snapshot.dc.power)} W`;
    document.getElementById('statDcWh').textContent = `${snapshot.dc.cumulativeWh.toFixed(1)} Wh`;

    // AI Predictions for Next Hour & 30-Day Bill
    const forecast = xgboost.predict24HourCurve(snapshot, settings.tariffRate);
    document.getElementById('statAiPrediction').textContent = `${Math.round(forecast.hourlyForecast[0].predictedPowerW)} W`;
    document.getElementById('statMonthlyBill').textContent = `${settings.currencySymbol}${forecast.estimatedMonthlyBill.toFixed(2)}`;

    // Update Meter Values
    document.getElementById('acGaugePowerVal').textContent = Math.round(snapshot.ac.power);
    document.getElementById('acVoltageVal').textContent = `${snapshot.ac.voltage.toFixed(1)} V`;
    document.getElementById('acCurrentVal').textContent = `${snapshot.ac.current.toFixed(2)} A`;
    document.getElementById('acPfVal').textContent = snapshot.ac.powerFactor.toFixed(2);

    document.getElementById('dcGaugePowerVal').textContent = Math.round(snapshot.dc.power);
    document.getElementById('dcVoltageVal').textContent = `${snapshot.dc.voltage.toFixed(1)} V`;
    document.getElementById('dcCurrentVal').textContent = `${snapshot.dc.current.toFixed(2)} A`;
    document.getElementById('dcEnergyVal').textContent = `${snapshot.dc.cumulativeWh.toFixed(1)} Wh`;

    // Draw Canvas Graphics
    charts.drawGauge('acGaugeCanvas', snapshot.ac.power, 3000, '#06b6d4');
    charts.drawGauge('dcGaugeCanvas', snapshot.dc.power, 150, '#10b981');
    charts.drawWaveform('acWaveformCanvas', snapshot.ac.voltage, snapshot.ac.frequency);
    charts.drawLivePowerChart('liveGraphCanvas', simulator.historyBuffer, xgboost);

    // Update Donut & 24h Forecast Charts if Analytics Tab is visible
    if (activeTabId === 'analyticsTab') {
      charts.drawDonutChart('donutChartCanvas', snapshot.ac.power, snapshot.dc.power);
      charts.draw24hForecastChart('forecastChartCanvas', forecast.hourlyForecast);

      const total = snapshot.totalPowerW || 1;
      const acPct = Math.round((snapshot.ac.power / total) * 100);
      document.getElementById('acPctText').textContent = `${acPct}%`;
      document.getElementById('dcPctText').textContent = `${100 - acPct}%`;
    }
  }

  // Start 1Hz timer
  liveTimer = setInterval(updateDashboardUI, 1000);

  // 8. Event Listeners & Interactive Controls

  // Simulation Speed Toggles
  document.getElementById('simSpeed1x').addEventListener('click', () => {
    simulator.simulationSpeed = 1.0;
    document.getElementById('simSpeed1x').className = 'btn btn-sm btn-primary';
    document.getElementById('simSpeed5x').className = 'btn btn-sm btn-secondary';
  });

  document.getElementById('simSpeed5x').addEventListener('click', () => {
    simulator.simulationSpeed = 5.0;
    document.getElementById('simSpeed5x').className = 'btn btn-sm btn-primary';
    document.getElementById('simSpeed1x').className = 'btn btn-sm btn-secondary';
  });

  // Inject Anomaly Button
  document.getElementById('anomalyInjectorBtn').addEventListener('click', () => {
    simulator.injectAnomaly('spike');
  });

  // Theme Toggle Button
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    document.getElementById('themeToggleBtn').innerHTML = isLight ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
  });

  // Hyperparameter Sliders Binding
  const paramEstimators = document.getElementById('paramEstimators');
  const paramMaxDepth = document.getElementById('paramMaxDepth');
  const paramLearningRate = document.getElementById('paramLearningRate');
  const paramTariff = document.getElementById('paramTariff');

  paramEstimators.addEventListener('input', (e) => {
    document.getElementById('valEstimators').textContent = e.target.value;
    xgboost.numEstimators = parseInt(e.target.value);
  });

  paramMaxDepth.addEventListener('input', (e) => {
    document.getElementById('valMaxDepth').textContent = e.target.value;
    xgboost.maxDepth = parseInt(e.target.value);
  });

  paramLearningRate.addEventListener('input', (e) => {
    document.getElementById('valLearningRate').textContent = parseFloat(e.target.value).toFixed(2);
    xgboost.learningRate = parseFloat(e.target.value);
  });

  paramTariff.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value).toFixed(2);
    document.getElementById('valTariff').textContent = val;
    settings.tariffRate = parseFloat(val);
    storage.saveSettings(settings);
  });

  // Train Model Button Logic
  function executeModelTraining() {
    const progressBox = document.getElementById('trainProgressBox');
    const progressFill = document.getElementById('progressBarFill');
    if (progressBox) progressBox.classList.add('active');

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 20;
      if (progressFill) progressFill.style.width = `${currentProgress}%`;

      if (currentProgress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          if (progressBox) progressBox.classList.remove('active');
          
          // Execute training on generated dataset
          const dataset = simulator.generateSyntheticTrainingDataset(250);
          xgboost.train(dataset);
          
          updateDiagnosticsUI();
          renderFeatureImportancesUI();
          xgboost.renderTreeSvg(0);
          
          alertMgr.triggerAlert({
            id: 'train_success',
            title: 'XGBoost Training Complete!',
            message: `Trained ${xgboost.trees.length} trees with R² score of ${xgboost.metrics.r2}.`,
            type: 'info',
            recommendation: 'Model parameters updated for real-time inference.'
          });
        }, 300);
      }
    }, 120);
  }

  document.getElementById('trainModelBtn').addEventListener('click', executeModelTraining);
  document.getElementById('quickTrainBtn').addEventListener('click', executeModelTraining);

  // Tree Selector Dropdown Change
  document.getElementById('treeSelectDropdown').addEventListener('change', (e) => {
    const idx = parseInt(e.target.value);
    xgboost.renderTreeSvg(idx);
  });

  // CSV Export Button
  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    storage.exportToCsv(simulator.historyBuffer);
  });

  // Generate PDF Audit Report Button
  document.getElementById('generatePdfBtn').addEventListener('click', () => {
    const snapshot = simulator.getLatestSnapshot();
    pdfExporter.generateEnergyAuditReport(snapshot, xgboost, settings);
  });

  // Clear Alerts History
  document.getElementById('clearAlertsBtn').addEventListener('click', () => {
    alertMgr.clearAlerts();
  });

  // Initial UI Render Calls
  renderApplianceDeckUI();
  renderFeatureImportancesUI();
  updateDiagnosticsUI();
  alertMgr.renderAlertsListUI();
  updateDashboardUI();
});
