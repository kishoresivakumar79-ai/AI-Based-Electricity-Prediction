/* ==========================================================================
   Storage & Data Management Module (LocalStorage & CSV Export/Import)
   ========================================================================== */

class StorageManager {
  constructor() {
    this.storageKeySettings = 'smart_energy_settings';
    this.storageKeyLogs = 'smart_energy_logs';
  }

  saveSettings(settings) {
    localStorage.setItem(this.storageKeySettings, JSON.stringify(settings));
  }

  loadSettings() {
    const raw = localStorage.getItem(this.storageKeySettings);
    if (!raw) {
      return {
        tariffRate: 0.15, // $0.15 per kWh
        currencySymbol: '$',
        maxPowerAlertW: 2200,
        darkTheme: true
      };
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      return { tariffRate: 0.15, currencySymbol: '$', maxPowerAlertW: 2200, darkTheme: true };
    }
  }

  /**
   * Export telemetry history to downloadable CSV file
   */
  exportToCsv(historyBuffer) {
    if (!historyBuffer || historyBuffer.length === 0) return;

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Timestamp,HourOfDay,DayOfWeek,AC_Voltage_V,AC_Current_A,AC_Power_W,AC_PF,AC_Energy_kWh,DC_Voltage_V,DC_Current_A,DC_Power_W,DC_Energy_Wh,Total_Power_W\n";

    historyBuffer.forEach(row => {
      const line = [
        `"${row.timeString}"`,
        row.hourOfDay,
        row.dayOfWeek,
        row.ac.voltage,
        row.ac.current,
        row.ac.power,
        row.ac.powerFactor,
        row.ac.cumulativeKWh,
        row.dc.voltage,
        row.dc.current,
        row.dc.power,
        row.dc.cumulativeWh,
        row.totalPowerW
      ].join(",");
      csvContent += line + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `smart_energy_telemetry_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Import custom CSV file for dataset training
   */
  parseCsvFile(file, callback) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const lines = text.split("\n");
      const dataset = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const cols = line.split(",");

        if (cols.length >= 7) {
          dataset.push({
            hourOfDay: parseFloat(cols[1]) || 12,
            dayOfWeek: parseFloat(cols[2]) || 1,
            ambientTemp: 25.0,
            acPower: parseFloat(cols[5]) || 0,
            dcPower: parseFloat(cols[10]) || 0,
            powerFactor: parseFloat(cols[6]) || 0.95,
            totalPower: parseFloat(cols[12]) || parseFloat(cols[5]) || 0
          });
        }
      }
      callback(dataset);
    };
    reader.readAsText(file);
  }
}

// Global instance
window.storageManager = new StorageManager();
