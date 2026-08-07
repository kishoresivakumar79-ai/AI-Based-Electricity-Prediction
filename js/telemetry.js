/* ==========================================================================
   Telemetry Module - Dual AC & DC Hardware Meter Simulator
   ========================================================================== */

class EnergyTelemetrySimulator {
  constructor() {
    // AC Appliances State
    this.acAppliances = [
      { id: 'ac_tv', name: 'Smart OLED TV', basePower: 120, type: 'AC', active: true, icon: 'fa-tv' },
      { id: 'ac_aircon', name: 'Inverter AC (1.5 Ton)', basePower: 1450, type: 'AC', active: true, icon: 'fa-snowflake' },
      { id: 'ac_fan', name: 'BLDC Smart Ceiling Fan', basePower: 55, type: 'AC', active: true, icon: 'fa-fan' },
      { id: 'ac_fridge', name: 'Double Door Refrigerator', basePower: 220, type: 'AC', active: true, icon: 'fa-box' },
      { id: 'ac_heater', name: 'Water Geyser/Heater', basePower: 1800, type: 'AC', active: false, icon: 'fa-fire' }
    ];

    // DC USB-C Devices State
    this.dcDevices = [
      { id: 'dc_phone', name: 'Smartphone Fast Charge', basePower: 22, voltage: 9, type: 'DC', active: true, icon: 'fa-mobile-screen-button' },
      { id: 'dc_laptop', name: 'Laptop USB-C PD (65W)', basePower: 62, voltage: 20, type: 'DC', active: true, icon: 'fa-laptop' },
      { id: 'dc_tablet', name: 'Tablet Pro (30W)', basePower: 28, voltage: 15, type: 'DC', active: false, icon: 'fa-tablet-screen-button' },
      { id: 'dc_drone', name: 'Drone Fast Charger', basePower: 85, voltage: 28, type: 'DC', active: false, icon: 'fa-battery-charging' }
    ];

    // Meter State
    this.acVoltage = 230.0;
    this.acFrequency = 50.0;
    this.acPowerFactor = 0.94;
    this.acCumulativeKWh = 12.450;

    this.dcVoltage = 20.0; // USB PD Negotiated
    this.dcCumulativeWh = 420.5;

    // Simulation Speed & Anomaly State
    this.simulationSpeed = 1.0; // 1x, 2x, 5x
    this.anomalyActive = false;
    this.anomalyType = null; // 'spike', 'voltage_dip', 'low_pf'

    // Historical Buffer (Last 100 Ticks for real-time graphs)
    this.historyBuffer = [];
    this.maxHistoryLength = 60;
  }

  toggleAppliance(id) {
    let item = this.acAppliances.find(a => a.id === id) || this.dcDevices.find(d => d.id === id);
    if (item) {
      item.active = !item.active;
    }
    return item ? item.active : false;
  }

  injectAnomaly(type) {
    this.anomalyActive = true;
    this.anomalyType = type;
    setTimeout(() => {
      this.anomalyActive = false;
      this.anomalyType = null;
    }, 8000); // Anomaly lasts 8 seconds
  }

  tick() {
    const now = new Date();

    // 1. Calculate Active AC Power (Sum of active AC loads + slight random noise)
    let acTotalPower = 0;
    this.acAppliances.forEach(app => {
      if (app.active) {
        // Small 2% random variation
        const noise = (Math.random() - 0.5) * 0.04 * app.basePower;
        acTotalPower += (app.basePower + noise);
      }
    });

    // AC Voltage fluctuation
    let voltageNoise = (Math.random() - 0.5) * 2.5;
    this.acVoltage = 230.0 + voltageNoise;

    // Power factor fluctuation
    let pfNoise = (Math.random() - 0.5) * 0.02;
    this.acPowerFactor = Math.min(0.99, Math.max(0.70, 0.94 + pfNoise));

    // 2. Calculate Active DC Power
    let dcTotalPower = 0;
    let maxDcVoltage = 5.0;
    this.dcDevices.forEach(dev => {
      if (dev.active) {
        const noise = (Math.random() - 0.5) * 0.05 * dev.basePower;
        dcTotalPower += (dev.basePower + noise);
        if (dev.voltage > maxDcVoltage) maxDcVoltage = dev.voltage;
      }
    });
    this.dcVoltage = maxDcVoltage;

    // Apply Anomaly Effects if triggered
    if (this.anomalyActive) {
      if (this.anomalyType === 'spike') {
        acTotalPower += 1800; // Sudden high load spike (e.g. compressor surge)
      } else if (this.anomalyType === 'voltage_dip') {
        this.acVoltage = 185.0; // Voltage drop anomaly
      } else if (this.anomalyType === 'low_pf') {
        this.acPowerFactor = 0.65; // Poor power factor penalty
      }
    }

    // Current calculations
    const acCurrent = acTotalPower > 0 ? (acTotalPower / (this.acVoltage * this.acPowerFactor)) : 0;
    const dcCurrent = dcTotalPower > 0 ? (dcTotalPower / this.dcVoltage) : 0;

    // Cumulative Energy increment (Power (W) * time interval / 3600 / 1000)
    const intervalSec = 1.0 * this.simulationSpeed;
    const acEnergyIncrementKWh = (acTotalPower * intervalSec) / 3600000;
    const dcEnergyIncrementWh = (dcTotalPower * intervalSec) / 3600;

    this.acCumulativeKWh += acEnergyIncrementKWh;
    this.dcCumulativeWh += dcEnergyIncrementWh;

    // Total System Power
    const totalPowerW = acTotalPower + dcTotalPower;

    const snapshot = {
      timestamp: now,
      timeString: now.toLocaleTimeString(),
      hourOfDay: now.getHours() + now.getMinutes() / 60,
      dayOfWeek: now.getDay(),
      ac: {
        voltage: parseFloat(this.acVoltage.toFixed(1)),
        current: parseFloat(acCurrent.toFixed(2)),
        power: parseFloat(acTotalPower.toFixed(1)),
        powerFactor: parseFloat(this.acPowerFactor.toFixed(2)),
        cumulativeKWh: parseFloat(this.acCumulativeKWh.toFixed(3))
      },
      dc: {
        voltage: parseFloat(this.dcVoltage.toFixed(1)),
        current: parseFloat(dcCurrent.toFixed(2)),
        power: parseFloat(dcTotalPower.toFixed(1)),
        cumulativeWh: parseFloat(this.dcCumulativeWh.toFixed(1))
      },
      totalPowerW: parseFloat(totalPowerW.toFixed(1)),
      anomalyActive: this.anomalyActive,
      anomalyType: this.anomalyType
    };

    // Maintain buffer
    this.historyBuffer.push(snapshot);
    if (this.historyBuffer.length > this.maxHistoryLength) {
      this.historyBuffer.shift();
    }

    return snapshot;
  }

  getLatestSnapshot() {
    return this.historyBuffer[this.historyBuffer.length - 1] || this.tick();
  }

  // Generate synthetic 24-hour training dataset for XGBoost AI training
  generateSyntheticTrainingDataset(numSamples = 200) {
    const dataset = [];
    const baseTime = new Date();
    baseTime.setHours(0, 0, 0, 0);

    for (let i = 0; i < numSamples; i++) {
      // Simulate continuous hours over past week
      const sampleTime = new Date(baseTime.getTime() - (numSamples - i) * 3600 * 1000);
      const hour = sampleTime.getHours();
      const day = sampleTime.getDay();

      // Ambient temperature profile (cooler at night, warmer in afternoon)
      const temp = 22 + 8 * Math.sin(((hour - 8) / 24) * 2 * Math.PI) + (Math.random() - 0.5) * 3;

      // Realistic AC usage pattern: Peak in afternoon (AC load) and evening (TV, lights)
      let acBase = 400; // fridge + background
      if (hour >= 12 && hour <= 17) acBase += 1300; // AC running in hot afternoon
      if (hour >= 18 && hour <= 23) acBase += 850;  // Evening TV + AC + Fans

      // Realistic DC usage pattern: Peak evening charging
      let dcBase = 30;
      if (hour >= 19 && hour <= 23) dcBase += 75;  // Laptops and phones charging

      const acPower = acBase + (Math.random() - 0.5) * 150;
      const dcPower = dcBase + (Math.random() - 0.5) * 15;
      const totalPower = acPower + dcPower;
      const pf = 0.90 + (Math.random() - 0.5) * 0.08;

      // Features: [hourOfDay, dayOfWeek, ambientTemp, acPower, dcPower, pf]
      // Target: totalEnergyKWh for next hour (Power / 1000)
      dataset.push({
        hourOfDay: hour,
        dayOfWeek: day,
        ambientTemp: parseFloat(temp.toFixed(1)),
        acPower: parseFloat(acPower.toFixed(1)),
        dcPower: parseFloat(dcPower.toFixed(1)),
        powerFactor: parseFloat(pf.toFixed(2)),
        totalPower: parseFloat(totalPower.toFixed(1)),
        targetNextHourEnergyKWh: parseFloat((totalPower / 1000).toFixed(3))
      });
    }

    return dataset;
  }
}

// Global instance
window.telemetrySimulator = new EnergyTelemetrySimulator();
