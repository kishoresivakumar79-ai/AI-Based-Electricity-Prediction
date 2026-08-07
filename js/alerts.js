/* ==========================================================================
   Alerts & Anomaly Detector Module
   ========================================================================== */

class AlertManager {
  constructor() {
    this.thresholds = {
      maxTotalPowerW: 2200,      // Max system power limit
      maxDcPowerW: 100,         // Max DC power limit
      minPowerFactor: 0.82,     // Min efficient power factor
      monthlyBudgetLimit: 120    // Monthly bill threshold in USD/Local Currency
    };

    this.alertLogs = [];
    this.unreadCount = 0;
    this.lastTriggerTimes = {}; // Prevents duplicate rapid spamming
  }

  setThreshold(key, val) {
    if (this.thresholds.hasOwnProperty(key)) {
      this.thresholds[key] = parseFloat(val);
    }
  }

  evaluateTelemetry(snapshot, xgboostModel) {
    const now = new Date();

    // 1. Over-Power Anomaly Check
    if (snapshot.totalPowerW > this.thresholds.maxTotalPowerW) {
      this.triggerAlert({
        id: 'overpower',
        title: 'High Power Consumption Spike Detected!',
        message: `Current system load (${snapshot.totalPowerW}W) exceeds safe threshold (${this.thresholds.maxTotalPowerW}W).`,
        type: 'critical',
        recommendation: 'Consider turning off high-power AC appliances like Water Heater or Inverter AC during peak hours.'
      });
    }

    // 2. Low Power Factor Check
    if (snapshot.ac.powerFactor < this.thresholds.minPowerFactor && snapshot.ac.power > 100) {
      this.triggerAlert({
        id: 'low_pf',
        title: 'Low AC Power Factor Warning',
        message: `AC Power Factor dropped to ${snapshot.ac.powerFactor}. Reactive power loss is occurring.`,
        type: 'warning',
        recommendation: 'Install power factor correction capacitors or inspect motor appliances (fans, AC compressor).'
      });
    }

    // 3. Voltage Fluctuations Anomaly
    if (snapshot.ac.voltage < 205.0) {
      this.triggerAlert({
        id: 'low_voltage',
        title: 'Under-Voltage Grid Instability',
        message: `AC Mains voltage dip detected: ${snapshot.ac.voltage}V (Normal: 230V).`,
        type: 'warning',
        recommendation: 'Use a voltage stabilizer for sensitive AC electronics to prevent motor burnout.'
      });
    }

    // 4. XGBoost ML Anomaly Residual Check (Unexpected surge vs AI Prediction)
    if (xgboostModel && xgboostModel.isTrained) {
      const xFeat = [snapshot.hourOfDay, snapshot.dayOfWeek, 26.0, snapshot.ac.power, snapshot.dc.power, snapshot.ac.powerFactor];
      const predictedW = xgboostModel.predict(xFeat);
      const residual = Math.abs(snapshot.totalPowerW - predictedW);

      if (residual > 600 && !snapshot.anomalyActive) {
        this.triggerAlert({
          id: 'ai_anomaly',
          title: 'XGBoost AI Pattern Anomaly Alert',
          message: `Measured load (${snapshot.totalPowerW}W) deviates by ${Math.round(residual)}W from AI predicted pattern (${Math.round(predictedW)}W).`,
          type: 'info',
          recommendation: 'Check if an unmonitored heavy electrical load was recently plugged in.'
        });
      }
    }
  }

  triggerAlert(alertObj) {
    const key = alertObj.id;
    const now = Date.now();

    // Prevent duplicate alert within 15 seconds
    if (this.lastTriggerTimes[key] && now - this.lastTriggerTimes[key] < 15000) {
      return;
    }

    this.lastTriggerTimes[key] = now;

    const fullAlert = {
      ...alertObj,
      timestamp: new Date().toLocaleTimeString(),
      dateString: new Date().toLocaleDateString()
    };

    this.alertLogs.unshift(fullAlert);
    if (this.alertLogs.length > 50) this.alertLogs.pop();

    this.unreadCount++;

    // Show UI Toast Notification
    this.showToast(fullAlert);
    this.updateBadgeUI();
    this.renderAlertsListUI();
  }

  showToast(alert) {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `alert-toast ${alert.type}`;
    
    let iconClass = 'fa-triangle-exclamation';
    if (alert.type === 'critical') iconClass = 'fa-circle-radiation';
    if (alert.type === 'info') iconClass = 'fa-circle-info';

    toast.innerHTML = `
      <div class="toast-icon"><i class="fa-solid ${iconClass}"></i></div>
      <div class="toast-content">
        <div class="toast-title">${alert.title}</div>
        <div class="toast-msg">${alert.message}</div>
      </div>
      <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
    `;

    toastContainer.appendChild(toast);

    // Auto remove toast after 5 seconds
    setTimeout(() => {
      if (toast.parentElement) toast.remove();
    }, 5000);
  }

  updateBadgeUI() {
    const badgeEl = document.getElementById('alertsBadgeCount');
    if (badgeEl) {
      badgeEl.textContent = this.unreadCount > 0 ? this.unreadCount : '0';
      badgeEl.style.display = this.unreadCount > 0 ? 'inline-block' : 'none';
    }
  }

  clearAlerts() {
    this.alertLogs = [];
    this.unreadCount = 0;
    this.updateBadgeUI();
    this.renderAlertsListUI();
  }

  renderAlertsListUI() {
    const listEl = document.getElementById('alertsListFeed');
    if (!listEl) return;

    if (this.alertLogs.length === 0) {
      listEl.innerHTML = `
        <div class="glass-card" style="text-align: center; padding: 2rem;">
          <i class="fa-solid fa-shield-halved" style="font-size: 2.5rem; color: #10b981; margin-bottom: 0.5rem;"></i>
          <h4 style="color: #f8fafc;">All Systems Operating Normally</h4>
          <p style="font-size: 0.85rem; color: #64748b;">No high power alerts or electrical anomalies detected.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = this.alertLogs.map(a => `
      <div class="glass-card alert-feed-item ${a.type}">
        <div class="alert-feed-header">
          <span class="badge ${a.type}">${a.type.toUpperCase()}</span>
          <span class="time mono">${a.timestamp}</span>
        </div>
        <h4 class="alert-feed-title">${a.title}</h4>
        <p class="alert-feed-msg">${a.message}</p>
        <div class="alert-tip-box">
          <i class="fa-solid fa-lightbulb"></i> <strong>Energy Saving Tip:</strong> ${a.recommendation}
        </div>
      </div>
    `).join('');
  }
}

// Global instance
window.alertManager = new AlertManager();
