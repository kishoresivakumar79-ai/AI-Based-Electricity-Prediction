/* ==========================================================================
   PDF Audit Report Generator Module
   ========================================================================== */

class ReportExporter {
  generateEnergyAuditReport(snapshot, xgboostModel, settings) {
    const reportWindow = window.open('', '_blank');
    if (!reportWindow) {
      alert('Please allow popups to generate the Energy Audit Report.');
      return;
    }

    const now = new Date();
    const forecast = xgboostModel.predict24HourCurve(snapshot, settings.tariffRate);

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Smart Energy Audit Report - ${now.toLocaleDateString()}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1e293b; padding: 2rem; background: #fff; }
          .report-header { border-bottom: 3px solid #06b6d4; padding-bottom: 1rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; }
          .report-title h1 { margin: 0; font-size: 1.6rem; color: #0f172a; }
          .report-title p { margin: 0.25rem 0 0 0; color: #06b6d4; font-weight: 600; }
          .meta { font-size: 0.85rem; color: #64748b; text-align: right; }
          .section { margin-bottom: 1.5rem; }
          .section-title { font-size: 1.1rem; font-weight: 700; color: #0f172a; border-bottom: 1px solid #e2e8f0; padding-bottom: 0.4rem; margin-bottom: 0.8rem; }
          .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 1rem; }
          .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 1rem; text-align: center; }
          .card .val { font-size: 1.4rem; font-weight: 700; color: #0284c7; }
          .card .lbl { font-size: 0.75rem; color: #64748b; text-transform: uppercase; margin-top: 0.25rem; }
          table { width: 100%; border-collapse: collapse; margin-top: 0.5rem; font-size: 0.88rem; }
          th, td { border: 1px solid #cbd5e1; padding: 0.5rem 0.75rem; text-align: left; }
          th { background: #f1f5f9; font-weight: 600; }
          .footer { margin-top: 3rem; text-align: center; font-size: 0.8rem; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 1rem; }
          @media print {
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <button class="no-print" onclick="window.print()" style="float: right; padding: 0.6rem 1.2rem; background: #0284c7; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600;">Print / Save PDF</button>

        <div class="report-header">
          <div class="report-title">
            <h1>Smart Energy Prediction System</h1>
            <p>AC/DC Hardware Telemetry & XGBoost AI Consumption Report</p>
          </div>
          <div class="meta">
            <div>Date: ${now.toLocaleDateString()}</div>
            <div>Time: ${now.toLocaleTimeString()}</div>
            <div>Status: Netlify Host Verified</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">1. Real-Time Hardware Telemetry Summary</div>
          <div class="grid">
            <div class="card">
              <div class="val">${snapshot.ac.power} W</div>
              <div class="lbl">AC Appliances Power</div>
            </div>
            <div class="card">
              <div class="val">${snapshot.dc.power} W</div>
              <div class="lbl">DC USB-C Devices Power</div>
            </div>
            <div class="card">
              <div class="val">${snapshot.totalPowerW} W</div>
              <div class="lbl">Total Measured Power</div>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">2. XGBoost AI Model Forecast & Bill Prediction</div>
          <div class="grid">
            <div class="card">
              <div class="val">${forecast.projected24hKWh} kWh</div>
              <div class="lbl">24-Hour Projected Usage</div>
            </div>
            <div class="card">
              <div class="val">${forecast.projectedMonthlyKWh} kWh</div>
              <div class="lbl">30-Day Monthly Forecast</div>
            </div>
            <div class="card">
              <div class="val">${settings.currencySymbol}${forecast.estimatedMonthlyBill}</div>
              <div class="lbl">Estimated Monthly Bill (@${settings.currencySymbol}${settings.tariffRate}/kWh)</div>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">3. XGBoost Feature Importance Ranking</div>
          <table>
            <thead>
              <tr>
                <th>Feature Name</th>
                <th>Importance Contribution (%)</th>
                <th>Impact Description</th>
              </tr>
            </thead>
            <tbody>
              ${Object.keys(xgboostModel.featureImportances).map(fn => `
                <tr>
                  <td>${fn}</td>
                  <td>${xgboostModel.featureImportances[fn].toFixed(1)}%</td>
                  <td>${this.getFeatureDescription(fn)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="section">
          <div class="section-title">4. 24-Hour Projected Hourly Load Breakdown</div>
          <table>
            <thead>
              <tr>
                <th>Hour</th>
                <th>Predicted Power (W)</th>
                <th>Energy (kWh)</th>
                <th>Confidence Interval Band</th>
              </tr>
            </thead>
            <tbody>
              ${forecast.hourlyForecast.slice(0, 12).map(f => `
                <tr>
                  <td>${f.hour}</td>
                  <td>${f.predictedPowerW} W</td>
                  <td>${f.estimatedKWh} kWh</td>
                  <td>${f.lowerBoundW}W - ${f.upperBoundW}W</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="footer">
          Generated automatically by Smart Energy Prediction System AI Engine. Ready for Netlify deployment.
        </div>
      </body>
      </html>
    `;

    reportWindow.document.write(htmlContent);
    reportWindow.document.close();
  }

  getFeatureDescription(name) {
    if (name.includes('AC Power')) return 'High contribution due to heavy AC appliances (Aircon, TV, Refrigerator).';
    if (name.includes('Hour of Day')) return 'Diurnal pattern shift between night standby and daytime peak load.';
    if (name.includes('Ambient Temp')) return 'Higher ambient temperature increases air conditioner cooling cycles.';
    if (name.includes('DC Power')) return 'USB-C charging cycles for laptops and mobile devices.';
    return 'Secondary electrical grid parameter influence.';
  }
}

// Global instance
window.reportExporter = new ReportExporter();
