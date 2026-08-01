const ctx = document.getElementById('trafficChart');
const trafficChart = new Chart(ctx, {
  type: 'bar',
  data: {
    labels: ['North', 'South', 'East', 'West'],
    datasets: [{
      label: 'Vehicle Count',
      data: [22, 18, 30, 12],
      backgroundColor: ['#18d4ff', '#49f3b3', '#ffd166', '#ff5f7a'],
      borderRadius: 10
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#e2e8f0'
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { color: '#e2e8f0' },
        grid: { color: 'rgba(148,163,184,0.15)' }
      },
      x: {
        ticks: { color: '#e2e8f0' },
        grid: { display: false }
      }
    }
  }
});

function clearLights() {
  ['red', 'yellow', 'green'].forEach((id) => {
    document.getElementById(id).classList.remove('active');
  });
}

function updateInsightCards(data) {
  document.getElementById('insightLane').textContent = data.best_lane || 'East';
  document.getElementById('insightPhase').textContent = data.phase || 'East-West';
  document.getElementById('insightConfidence').textContent = String(data.rl_confidence || '0.92');
  document.getElementById('queuePressure').textContent = String(data.queue_pressure || '0.00');
  document.getElementById('congestionLevel').textContent = data.congestion_level || 'Low';
  document.getElementById('signalStrategy').textContent = data.signal_strategy || 'Adaptive';

  const summary = data.summary || {};
  document.getElementById('summaryApproach').textContent = summary.approach || 'Adaptive green timing control';
  document.getElementById('summaryPattern').textContent = summary.pattern || 'East-West peak demand';
  document.getElementById('summaryTrend').textContent = summary.trend || 'Congestion improving';
}

async function loadDashboardSummary() {
  try {
    const summaryResponse = await fetch('/api/dashboard');
    const summary = await summaryResponse.json();

    if (summary.status === 'success') {
      const values = [
        summary.lanes?.North ?? 0,
        summary.lanes?.South ?? 0,
        summary.lanes?.East ?? 0,
        summary.lanes?.West ?? 0,
      ];

      document.getElementById('totalVehicle').textContent = summary.total_vehicles ?? values.reduce((a, b) => a + b, 0);
      document.getElementById('waitingTime').textContent = `${summary.waiting_time ?? 18} s`;
      document.getElementById('greenTime').textContent = `${summary.green_time ?? 24} s`;
      document.getElementById('efficiencyValue').textContent = `${summary.efficiency ?? 96}%`;
      document.getElementById('green').classList.add('active');
      updateChart(values);
      updateInsightCards(summary);
    }
  } catch (error) {
    console.error('Failed to load dashboard summary:', error);
  }
}

function startSignal(seconds) {
  clearLights();
  document.getElementById('green').classList.add('active');
  document.getElementById('countdown').textContent = seconds;

  let count = seconds;
  const timer = setInterval(() => {
    count -= 1;
    document.getElementById('countdown').textContent = count;

    if (count <= 3 && count > 0) {
      clearLights();
      document.getElementById('yellow').classList.add('active');
    }

    if (count <= 0) {
      clearInterval(timer);
      clearLights();
      document.getElementById('red').classList.add('active');
      document.getElementById('countdown').textContent = '0';
    }
  }, 1000);
}

function updateChart(values) {
  trafficChart.data.datasets[0].data = values;
  trafficChart.update();
}

async function optimizeTraffic() {
  const payload = {
    north: Number(document.getElementById('north').value || 0),
    south: Number(document.getElementById('south').value || 0),
    east: Number(document.getElementById('east').value || 0),
    west: Number(document.getElementById('west').value || 0)
  };

  const total = payload.north + payload.south + payload.east + payload.west;
  document.getElementById('totalVehicle').textContent = total;

  try {
    const response = await fetch('/api/optimize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (data.status !== 'success') {
      throw new Error('Optimization failed');
    }

    const greenTime = data.green_time;
    const lane = data.best_lane;
    const waitingTime = data.waiting_time;
    const efficiency = data.efficiency;

    document.getElementById('greenTime').textContent = `${greenTime} s`;
    document.getElementById('waitingTime').textContent = `${waitingTime} s`;
    document.getElementById('efficiencyValue').textContent = `${efficiency}%`;
    document.getElementById('prediction').innerHTML =
      `🤖 AI recommends prioritizing the <strong>${lane}</strong> lane with a <strong>${greenTime}s</strong> green phase. RL confidence is <strong>${data.rl_confidence}</strong> and the estimated delay is <strong>${waitingTime}s</strong>.`;

    updateChart([payload.north, payload.south, payload.east, payload.west]);
    updateInsightCards(data);
    startSignal(greenTime);
  } catch (error) {
    document.getElementById('prediction').textContent = 'Signal optimization failed. Please try again.';
    console.error(error);
  }
}

function emergencyMode() {
  clearLights();
  document.getElementById('green').classList.add('active');
  document.getElementById('countdown').textContent = '30';
  document.getElementById('prediction').innerHTML = '🚑 Emergency vehicle detected. The system has granted a priority green signal to the critical corridor.';
  document.getElementById('greenTime').textContent = '30 s';
  updateInsightCards({ best_lane: 'Emergency', phase: 'Priority Corridor', rl_confidence: '0.99' });
  startSignal(30);
}

setInterval(() => {
  const values = [
    Math.floor(Math.random() * 35) + 8,
    Math.floor(Math.random() * 35) + 8,
    Math.floor(Math.random() * 35) + 8,
    Math.floor(Math.random() * 35) + 8
  ];

  document.getElementById('north').value = values[0];
  document.getElementById('south').value = values[1];
  document.getElementById('east').value = values[2];
  document.getElementById('west').value = values[3];

  updateChart(values);
}, 20000);

document.getElementById('optimizeButton').addEventListener('click', optimizeTraffic);
document.getElementById('emergencyButton').addEventListener('click', emergencyMode);
clearLights();
document.getElementById('red').classList.add('active');
loadDashboardSummary();
optimizeTraffic();
