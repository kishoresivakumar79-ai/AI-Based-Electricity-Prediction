/* ==========================================================================
   Charts & Canvas Visualization Engine (60fps High-Performance Rendering)
   ========================================================================== */

class ChartRenderer {
  constructor() {
    this.animationPhase = 0;
  }

  /**
   * Render Semi-Circular Power Meter Gauge on Canvas
   */
  drawGauge(canvasId, value, maxVal, colorHex, labelUnit = 'W') {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const width = canvas.width = 220;
    const height = canvas.height = 130;
    const centerX = width / 2;
    const centerY = height - 15;
    const radius = 80;

    ctx.clearRect(0, 0, width, height);

    // Background Gauge Arc (180 degrees)
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, Math.PI, 2 * Math.PI, false);
    ctx.lineWidth = 16;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Active Value Arc
    const pct = Math.min(1.0, Math.max(0, value / maxVal));
    const endAngle = Math.PI + pct * Math.PI;

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, Math.PI, endAngle, false);
    ctx.lineWidth = 16;
    ctx.strokeStyle = colorHex;
    ctx.lineCap = 'round';
    ctx.shadowColor = colorHex;
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0; // Reset shadow

    // Ticks
    for (let i = 0; i <= 5; i++) {
      const angle = Math.PI + (i / 5) * Math.PI;
      const x1 = centerX + (radius - 22) * Math.cos(angle);
      const y1 = centerY + (radius - 22) * Math.sin(angle);
      const x2 = centerX + (radius - 14) * Math.cos(angle);
      const y2 = centerY + (radius - 14) * Math.sin(angle);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.stroke();
    }
  }

  /**
   * Render Live AC Voltage Sine Wave Oscilloscope
   */
  drawWaveform(canvasId, voltage, frequency = 50) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const width = canvas.width = canvas.clientWidth || 300;
    const height = canvas.height = 65;
    const centerY = height / 2;

    this.animationPhase += 0.15;

    ctx.clearRect(0, 0, width, height);

    // Grid lines
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Sine Wave Path
    ctx.beginPath();
    const amplitude = (voltage / 250) * (height / 2 - 8);

    for (let x = 0; x < width; x++) {
      const angle = (x / 25) + this.animationPhase;
      const y = centerY + Math.sin(angle) * amplitude;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#06b6d4';
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  /**
   * Render AC vs DC Power Distribution Donut Chart
   */
  drawDonutChart(canvasId, acPower, dcPower) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const width = canvas.width = 180;
    const height = canvas.height = 180;
    const centerX = width / 2;
    const centerY = height / 2;
    const outerRadius = 70;
    const innerRadius = 45;

    const total = acPower + dcPower || 1;
    const acAngle = (acPower / total) * 2 * Math.PI;

    ctx.clearRect(0, 0, width, height);

    // AC Segment
    ctx.beginPath();
    ctx.arc(centerX, centerY, outerRadius, 0, acAngle, false);
    ctx.arc(centerX, centerY, innerRadius, acAngle, 0, true);
    ctx.fillStyle = '#06b6d4';
    ctx.fill();

    // DC Segment
    ctx.beginPath();
    ctx.arc(centerX, centerY, outerRadius, acAngle, 2 * Math.PI, false);
    ctx.arc(centerX, centerY, innerRadius, 2 * Math.PI, acAngle, true);
    ctx.fillStyle = '#10b981';
    ctx.fill();

    // Center Text
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 16px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const acPct = Math.round((acPower / total) * 100);
    ctx.fillText(`${acPct}% AC`, centerX, centerY);
  }

  /**
   * Render Real-Time Power Telemetry Line Chart (Actual vs XGBoost Predicted)
   */
  drawLivePowerChart(canvasId, historyBuffer, xgboostModel) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || historyBuffer.length < 2) return;
    const ctx = canvas.getContext('2d');

    const width = canvas.width = canvas.clientWidth || 600;
    const height = canvas.height = 200;
    const padding = { top: 20, right: 20, bottom: 30, left: 40 };

    ctx.clearRect(0, 0, width, height);

    // Max Y value calculation
    let maxPower = 500;
    historyBuffer.forEach(b => {
      if (b.totalPowerW > maxPower) maxPower = b.totalPowerW;
    });
    maxPower = Math.ceil(maxPower / 200) * 200;

    const graphW = width - padding.left - padding.right;
    const graphH = height - padding.top - padding.bottom;

    // Draw Y Axes & Grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter, sans-serif';

    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const yVal = (maxPower / steps) * i;
      const yPos = height - padding.bottom - (i / steps) * graphH;

      ctx.beginPath();
      ctx.moveTo(padding.left, yPos);
      ctx.lineTo(width - padding.right, yPos);
      ctx.stroke();

      ctx.fillText(`${yVal}W`, 5, yPos + 3);
    }

    // Actual Telemetry Line (Cyan)
    ctx.beginPath();
    historyBuffer.forEach((b, idx) => {
      const xPos = padding.left + (idx / (historyBuffer.length - 1)) * graphW;
      const yPos = height - padding.bottom - (b.totalPowerW / maxPower) * graphH;

      if (idx === 0) ctx.moveTo(xPos, yPos);
      else ctx.lineTo(xPos, yPos);
    });

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // XGBoost Predicted Line (Purple Dotted)
    if (xgboostModel && xgboostModel.isTrained) {
      ctx.beginPath();
      ctx.setLineDash([4, 4]);

      historyBuffer.forEach((b, idx) => {
        const xPos = padding.left + (idx / (historyBuffer.length - 1)) * graphW;

        // Generate prediction for snapshot
        const xFeat = [b.hourOfDay, b.dayOfWeek, 26.0, b.ac.power, b.dc.power, b.ac.powerFactor];
        const predW = xgboostModel.predict(xFeat);
        const yPos = height - padding.bottom - (predW / maxPower) * graphH;

        if (idx === 0) ctx.moveTo(xPos, yPos);
        else ctx.lineTo(xPos, yPos);
      });

      ctx.strokeStyle = '#8b5cf6';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]); // Reset line dash
    }
  }

  /**
   * Render 24-Hour Forecast Chart with Shaded Confidence Bounds
   */
  draw24hForecastChart(canvasId, hourlyForecast) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !hourlyForecast || hourlyForecast.length === 0) return;
    const ctx = canvas.getContext('2d');

    const width = canvas.width = canvas.clientWidth || 600;
    const height = canvas.height = 220;
    const padding = { top: 20, right: 20, bottom: 35, left: 45 };

    ctx.clearRect(0, 0, width, height);

    let maxW = 1000;
    hourlyForecast.forEach(f => {
      if (f.upperBoundW > maxW) maxW = f.upperBoundW;
    });
    maxW = Math.ceil(maxW / 500) * 500;

    const graphW = width - padding.left - padding.right;
    const graphH = height - padding.top - padding.bottom;

    // Grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px Inter';

    for (let i = 0; i <= 4; i++) {
      const val = (maxW / 4) * i;
      const yPos = height - padding.bottom - (i / 4) * graphH;

      ctx.beginPath();
      ctx.moveTo(padding.left, yPos);
      ctx.lineTo(width - padding.right, yPos);
      ctx.stroke();

      ctx.fillText(`${val}W`, 5, yPos + 3);
    }

    // Shaded Confidence Band (Upper & Lower bounds)
    ctx.beginPath();
    hourlyForecast.forEach((f, idx) => {
      const xPos = padding.left + (idx / (hourlyForecast.length - 1)) * graphW;
      const yPosUpper = height - padding.bottom - (f.upperBoundW / maxW) * graphH;
      if (idx === 0) ctx.moveTo(xPos, yPosUpper);
      else ctx.lineTo(xPos, yPosUpper);
    });

    for (let idx = hourlyForecast.length - 1; idx >= 0; idx--) {
      const f = hourlyForecast[idx];
      const xPos = padding.left + (idx / (hourlyForecast.length - 1)) * graphW;
      const yPosLower = height - padding.bottom - (f.lowerBoundW / maxW) * graphH;
      ctx.lineTo(xPos, yPosLower);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(139, 92, 246, 0.15)';
    ctx.fill();

    // Main Predicted Line
    ctx.beginPath();
    hourlyForecast.forEach((f, idx) => {
      const xPos = padding.left + (idx / (hourlyForecast.length - 1)) * graphW;
      const yPos = height - padding.bottom - (f.predictedPowerW / maxW) * graphH;

      if (idx === 0) ctx.moveTo(xPos, yPos);
      else ctx.lineTo(xPos, yPos);
    });

    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw Hour Labels on X Axis
    hourlyForecast.forEach((f, idx) => {
      if (idx % 3 === 0) {
        const xPos = padding.left + (idx / (hourlyForecast.length - 1)) * graphW;
        ctx.fillStyle = '#64748b';
        ctx.textAlign = 'center';
        ctx.fillText(f.hour, xPos, height - 10);
      }
    });
  }
}

// Global instance
window.chartRenderer = new ChartRenderer();
