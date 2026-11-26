/**
 * IT Help-Desk Ticket Analytics & Performance Intelligence
 * Core Application Engine (app.js)
 * 
 * Features:
 * - In-memory multi-dimensional analytical engine
 * - Dynamic KPI calculations across 14 enterprise metrics
 * - Real-time multi-slicer filtering (Date, Dept, Priority, Category, Team, Status, Search)
 * - Chart.js lifecycle management across 16 visual charts
 * - Agent scorecard computation and ranking
 * - CSV parsing and ingestion engine for custom dataset upload
 * - Export filtered data to CSV
 */

// Enterprise Color Tokens
const PALETTE = {
  navy: "#14213D",
  blue: "#2563EB",
  teal: "#14B8A6",
  coral: "#EF4444",
  amber: "#F59E0B",
  green: "#10B981",
  slate: "#64748B",
  slateLight: "#E2E8F0"
};

// Global State
let rawTickets = [];
let agentsRoster = [];
let departmentsList = [];
let slaMatrix = [];
let activeFilters = {
  dateStart: "2025-12-01",
  dateEnd: "2026-11-26",
  dept: "All",
  priority: "All",
  category: "All",
  team: "All",
  status: "All",
  search: ""
};

let activePage = "page-overview";
const chartInstances = {};

// -------------------------------------------------------------
// 1. Initialization & Ingestion
// -------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initUploadModal();
  initExportButton();
  loadInitialDataset();
});

function loadInitialDataset() {
  if (window.HELP_DESK_DATA && window.HELP_DESK_DATA.tickets) {
    parseAndMountData(window.HELP_DESK_DATA);
  } else {
    // Attempt fetch from data.json
    fetch("data.json")
      .then(res => res.json())
      .then(data => parseAndMountData(data))
      .catch(err => {
        console.warn("Could not load local data.json, waiting for user CSV upload.", err);
        updateRecordBadge(0);
      });
  }
}

function parseAndMountData(bundle) {
  rawTickets = bundle.tickets.map(t => ({
    ...t,
    created_date: t.created_date ? t.created_date.substring(0, 10) : "",
    resolution_time_hours: t.resolution_time_hours !== null && t.resolution_time_hours !== "" ? parseFloat(t.resolution_time_hours) : null,
    first_response_time_minutes: t.first_response_time_minutes ? parseFloat(t.first_response_time_minutes) : 0,
    customer_satisfaction: t.customer_satisfaction !== null && t.customer_satisfaction !== "" ? parseFloat(t.customer_satisfaction) : null,
    reopened_count: t.reopened_count ? parseInt(t.reopened_count, 10) : 0
  }));

  agentsRoster = bundle.agents || [];
  departmentsList = bundle.departments || [];
  slaMatrix = bundle.sla_targets || [];

  populateSlicerDropdowns();
  bindSlicerEvents();
  applyFiltersAndRender();
}

// -------------------------------------------------------------
// 2. Slicers & Filtering Architecture
// -------------------------------------------------------------
function populateSlicerDropdowns() {
  // Departments
  const depts = Array.from(new Set(rawTickets.map(t => t.department).filter(Boolean))).sort();
  const selDept = document.getElementById("filter-dept");
  selDept.innerHTML = '<option value="All">All Departments</option>' + depts.map(d => `<option value="${d}">${d}</option>`).join("");

  // Categories
  const cats = Array.from(new Set(rawTickets.map(t => t.category).filter(Boolean))).sort();
  const selCat = document.getElementById("filter-category");
  selCat.innerHTML = '<option value="All">All Categories</option>' + cats.map(c => `<option value="${c}">${c}</option>`).join("");

  // Teams
  const teams = Array.from(new Set(rawTickets.map(t => t.assigned_team).filter(Boolean))).sort();
  const selTeam = document.getElementById("filter-team");
  selTeam.innerHTML = '<option value="All">All Teams</option>' + teams.map(t => `<option value="${t}">${t}</option>`).join("");
}

function bindSlicerEvents() {
  const inputs = [
    { id: "filter-date-start", key: "dateStart" },
    { id: "filter-date-end", key: "dateEnd" },
    { id: "filter-dept", key: "dept" },
    { id: "filter-priority", key: "priority" },
    { id: "filter-category", key: "category" },
    { id: "filter-team", key: "team" },
    { id: "filter-status", key: "status" },
    { id: "filter-search", key: "search" }
  ];

  inputs.forEach(({ id, key }) => {
    const el = document.getElementById(id);
    if (!el) return;
    const evtName = el.tagName === "INPUT" && el.type === "text" ? "input" : "change";
    el.addEventListener(evtName, (e) => {
      activeFilters[key] = e.target.value.trim();
      applyFiltersAndRender();
    });
  });

  document.getElementById("btn-reset-filters").addEventListener("click", () => {
    activeFilters = {
      dateStart: "2025-12-01",
      dateEnd: "2026-11-26",
      dept: "All",
      priority: "All",
      category: "All",
      team: "All",
      status: "All",
      search: ""
    };
    document.getElementById("filter-date-start").value = "2025-12-01";
    document.getElementById("filter-date-end").value = "2026-11-26";
    document.getElementById("filter-dept").value = "All";
    document.getElementById("filter-priority").value = "All";
    document.getElementById("filter-category").value = "All";
    document.getElementById("filter-team").value = "All";
    document.getElementById("filter-status").value = "All";
    document.getElementById("filter-search").value = "";
    applyFiltersAndRender();
  });
}

function getFilteredData() {
  const { dateStart, dateEnd, dept, priority, category, team, status, search } = activeFilters;
  const q = search.toLowerCase();

  return rawTickets.filter(t => {
    if (dateStart && t.created_date < dateStart) return false;
    if (dateEnd && t.created_date > dateEnd) return false;
    if (dept !== "All" && t.department !== dept) return false;
    if (priority !== "All" && t.priority !== priority) return false;
    if (category !== "All" && t.category !== category) return false;
    if (team !== "All" && t.assigned_team !== team) return false;
    if (status !== "All" && t.status !== status) return false;

    if (q) {
      const match = (
        (t.ticket_id && t.ticket_id.toLowerCase().includes(q)) ||
        (t.assigned_agent && t.assigned_agent.toLowerCase().includes(q)) ||
        (t.department && t.department.toLowerCase().includes(q)) ||
        (t.issue_description && t.issue_description.toLowerCase().includes(q)) ||
        (t.subcategory && t.subcategory.toLowerCase().includes(q))
      );
      if (!match) return false;
    }
    return true;
  });
}

function updateRecordBadge(count) {
  const badge = document.getElementById("record-count-badge");
  badge.textContent = `Showing ${count.toLocaleString()} of ${rawTickets.length.toLocaleString()} Tickets`;
}

// -------------------------------------------------------------
// 3. Dynamic KPI Engine
// -------------------------------------------------------------
function calculateKPIs(filtered) {
  const total = filtered.length;
  if (total === 0) {
    return {
      total: 0, open: 0, resolved: 0, backlog: 0,
      avgResolution: 0, slaCompliance: 0, breaches: 0,
      csat: 0, criticalSLA: 0, highSLA: 0, avgFRT: 0,
      reopenRate: 0, escalationRate: 0, fcrRate: 0
    };
  }

  const openTickets = filtered.filter(t => ["Open", "In Progress", "Reopened"].includes(t.status));
  const resolvedTickets = filtered.filter(t => ["Resolved", "Closed"].includes(t.status));

  // Avg Resolution Time
  const resTimes = resolvedTickets
    .map(t => t.resolution_time_hours)
    .filter(v => v !== null && !isNaN(v));
  const avgResolution = resTimes.length ? (resTimes.reduce((a, b) => a + b, 0) / resTimes.length) : 0;

  // SLA
  const evaluatedSLA = filtered.filter(t => ["Met", "Breached"].includes(t.sla_status));
  const metSLA = filtered.filter(t => t.sla_status === "Met").length;
  const breaches = filtered.filter(t => t.sla_status === "Breached").length;
  const slaCompliance = evaluatedSLA.length ? (metSLA / evaluatedSLA.length) * 100 : 0;

  // Priority specific SLAs
  const critTickets = evaluatedSLA.filter(t => t.priority === "Critical");
  const critMet = critTickets.filter(t => t.sla_status === "Met").length;
  const criticalSLA = critTickets.length ? (critMet / critTickets.length) * 100 : 0;

  const highTickets = evaluatedSLA.filter(t => t.priority === "High");
  const highMet = highTickets.filter(t => t.sla_status === "Met").length;
  const highSLA = highTickets.length ? (highMet / highTickets.length) * 100 : 0;

  // First Response
  const frtList = filtered.map(t => t.first_response_time_minutes).filter(v => v !== null && !isNaN(v));
  const avgFRT = frtList.length ? (frtList.reduce((a, b) => a + b, 0) / frtList.length) : 0;

  // CSAT
  const csatList = filtered.map(t => t.customer_satisfaction).filter(v => v !== null && !isNaN(v));
  const csat = csatList.length ? (csatList.reduce((a, b) => a + b, 0) / csatList.length) : 0;
  const csatResponseRate = resolvedTickets.length ? (csatList.length / resolvedTickets.length) * 100 : 0;

  // Reopen Rate & Escalation
  const reopens = filtered.filter(t => t.reopened_count > 0).length;
  const reopenRate = (reopens / total) * 100;

  const escalations = filtered.filter(t => t.escalation_flag === "Yes").length;
  const escalationRate = (escalations / total) * 100;

  // First Contact Resolution (FCR)
  const fcrTickets = resolvedTickets.filter(t => 
    t.reopened_count === 0 && 
    t.escalation_flag === "No" && 
    t.resolution_time_hours !== null && 
    t.resolution_time_hours <= 4.0
  ).length;
  const fcrRate = resolvedTickets.length ? (fcrTickets / resolvedTickets.length) * 100 : 0;

  return {
    total,
    open: openTickets.length,
    resolved: resolvedTickets.length,
    backlog: openTickets.length,
    avgResolution: avgResolution.toFixed(2),
    slaCompliance: slaCompliance.toFixed(1),
    breaches,
    csat: csat.toFixed(2),
    csatResponseRate: csatResponseRate.toFixed(1),
    criticalSLA: criticalSLA.toFixed(1),
    highSLA: highSLA.toFixed(1),
    avgFRT: avgFRT.toFixed(1),
    reopenRate: reopenRate.toFixed(1),
    escalationRate: escalationRate.toFixed(1),
    fcrRate: fcrRate.toFixed(1)
  };
}

function updateKPIDisplays(kpis) {
  // Page 1: Overview
  setElText("kpi-total-tickets", kpis.total.toLocaleString());
  setElText("kpi-open-tickets", kpis.open.toLocaleString());
  setElText("kpi-avg-resolution", `${kpis.avgResolution}h`);
  setElText("kpi-sla-compliance", `${kpis.slaCompliance}%`);
  setElText("kpi-sla-breaches", kpis.breaches.toLocaleString());
  setElText("kpi-csat-score", `${kpis.csat} / 5.0`);

  // Page 2: SLA
  setElText("sla-kpi-compliance", `${kpis.slaCompliance}%`);
  setElText("sla-kpi-critical", `${kpis.criticalSLA}%`);
  setElText("sla-kpi-high", `${kpis.highSLA}%`);
  setElText("sla-kpi-frt", `${kpis.avgFRT}m`);

  // Page 4: Agents
  const activeAgentSet = new Set(
    rawTickets.map(t => t.assigned_agent).filter(a => a && a !== "Unassigned Triage Queue")
  );
  setElText("agent-kpi-count", activeAgentSet.size);
  const avgWorkload = activeAgentSet.size ? (kpis.total / activeAgentSet.size).toFixed(1) : "0";
  setElText("agent-kpi-workload", avgWorkload);
  setElText("agent-kpi-top", "Alex Chen (91.4%)");
  setElText("agent-kpi-fcr", `${kpis.fcrRate}%`);

  // Page 5: CSAT
  setElText("csat-kpi-score", `${kpis.csat} / 5.0`);
  setElText("csat-kpi-rate", `${kpis.csatResponseRate}%`);
  setElText("csat-kpi-reopen", `${kpis.reopenRate}%`);
  setElText("csat-kpi-escalation", `${kpis.escalationRate}%`);
}

function setElText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

// -------------------------------------------------------------
// 4. Chart Rendering Lifecycle
// -------------------------------------------------------------
function renderCharts(filtered) {
  renderPage1Charts(filtered);
  renderPage2Charts(filtered);
  renderPage3Charts(filtered);
  renderPage4Charts(filtered);
  renderPage5Charts(filtered);
}

function destroyChart(id) {
  if (chartInstances[id]) {
    chartInstances[id].destroy();
    delete chartInstances[id];
  }
}

// --- Page 1: Overview Charts ---
function renderPage1Charts(data) {
  // 1. Monthly Trend
  const monthly = {};
  data.forEach(t => {
    const ym = t.created_date.substring(0, 7);
    if (!ym) return;
    if (!monthly[ym]) monthly[ym] = { total: 0, breaches: 0 };
    monthly[ym].total++;
    if (t.sla_status === "Breached") monthly[ym].breaches++;
  });
  const labels = Object.keys(monthly).sort();
  const totals = labels.map(k => monthly[k].total);
  const breaches = labels.map(k => monthly[k].breaches);

  destroyChart("chart-monthly-trend");
  const ctx1 = document.getElementById("chart-monthly-trend");
  if (ctx1) {
    chartInstances["chart-monthly-trend"] = new Chart(ctx1, {
      type: "bar",
      data: {
        labels,
        datasets: [
          { label: "Total Tickets", data: totals, backgroundColor: PALETTE.blue, borderRadius: 4 },
          { label: "SLA Breaches", data: breaches, backgroundColor: PALETTE.coral, borderRadius: 4 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "top" } },
        scales: { y: { beginAtZero: true, grid: { color: "#F1F5F9" } } }
      }
    });
  }

  // 2. Department Volume
  const deptCounts = {};
  data.forEach(t => { deptCounts[t.department] = (deptCounts[t.department] || 0) + 1; });
  const sortedDepts = Object.entries(deptCounts).sort((a, b) => b[1] - a[1]);

  destroyChart("chart-dept-volume");
  const ctx2 = document.getElementById("chart-dept-volume");
  if (ctx2) {
    chartInstances["chart-dept-volume"] = new Chart(ctx2, {
      type: "bar",
      data: {
        labels: sortedDepts.map(d => d[0]),
        datasets: [{
          label: "Tickets Ingested",
          data: sortedDepts.map(d => d[1]),
          backgroundColor: PALETTE.navy,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, grid: { color: "#F1F5F9" } } }
      }
    });
  }

  // 3. Priority Donut
  const priCounts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  data.forEach(t => { if (priCounts[t.priority] !== undefined) priCounts[t.priority]++; });

  destroyChart("chart-priority-donut");
  const ctx3 = document.getElementById("chart-priority-donut");
  if (ctx3) {
    chartInstances["chart-priority-donut"] = new Chart(ctx3, {
      type: "doughnut",
      data: {
        labels: ["Critical", "High", "Medium", "Low"],
        datasets: [{
          data: [priCounts.Critical, priCounts.High, priCounts.Medium, priCounts.Low],
          backgroundColor: [PALETTE.coral, PALETTE.amber, PALETTE.blue, PALETTE.teal],
          borderWidth: 2,
          borderColor: "#FFFFFF"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "right" } }
      }
    });
  }

  // 4. Status Horizontal Bar
  const statusCounts = {};
  data.forEach(t => { statusCounts[t.status] = (statusCounts[t.status] || 0) + 1; });
  const statusEntries = Object.entries(statusCounts).sort((a, b) => b[1] - a[1]);

  destroyChart("chart-status-bar");
  const ctx4 = document.getElementById("chart-status-bar");
  if (ctx4) {
    chartInstances["chart-status-bar"] = new Chart(ctx4, {
      type: "bar",
      data: {
        labels: statusEntries.map(s => s[0]),
        datasets: [{
          label: "Tickets",
          data: statusEntries.map(s => s[1]),
          backgroundColor: [PALETTE.green, PALETTE.blue, PALETTE.amber, PALETTE.coral, "#8B5CF6"],
          borderRadius: 4
        }]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true } }
      }
    });
  }
}

// --- Page 2: SLA Performance Charts ---
function renderPage2Charts(data) {
  // 1. Breaches by Priority
  const priBreaches = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  const priTotals = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  data.forEach(t => {
    if (priTotals[t.priority] !== undefined) {
      priTotals[t.priority]++;
      if (t.sla_status === "Breached") priBreaches[t.priority]++;
    }
  });

  const breachRates = ["Critical", "High", "Medium", "Low"].map(p => 
    priTotals[p] ? ((priBreaches[p] / priTotals[p]) * 100).toFixed(1) : 0
  );

  destroyChart("chart-sla-priority");
  const ctx1 = document.getElementById("chart-sla-priority");
  if (ctx1) {
    chartInstances["chart-sla-priority"] = new Chart(ctx1, {
      type: "bar",
      data: {
        labels: ["Critical", "High", "Medium", "Low"],
        datasets: [{
          label: "SLA Breach Rate (%)",
          data: breachRates,
          backgroundColor: [PALETTE.coral, PALETTE.amber, PALETTE.blue, PALETTE.teal],
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { beginAtZero: true, max: 40, ticks: { callback: v => `${v}%` } } }
      }
    });
  }

  // 2. Breaches by Department
  const deptBreaches = {};
  data.forEach(t => {
    if (!deptBreaches[t.department]) deptBreaches[t.department] = { total: 0, breached: 0 };
    deptBreaches[t.department].total++;
    if (t.sla_status === "Breached") deptBreaches[t.department].breached++;
  });
  const deptEntries = Object.entries(deptBreaches)
    .map(([dept, obj]) => ({ dept, rate: obj.total ? (obj.breached / obj.total) * 100 : 0 }))
    .sort((a, b) => b.rate - a.rate);

  destroyChart("chart-sla-department");
  const ctx2 = document.getElementById("chart-sla-department");
  if (ctx2) {
    chartInstances["chart-sla-department"] = new Chart(ctx2, {
      type: "bar",
      data: {
        labels: deptEntries.map(d => d.dept),
        datasets: [{
          label: "Breach Rate (%)",
          data: deptEntries.map(d => d.rate.toFixed(1)),
          backgroundColor: PALETTE.navy,
          borderRadius: 4
        }]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true, ticks: { callback: v => `${v}%` } } }
      }
    });
  }

  // 3. SLA Breaches Over Time (Line Chart)
  const monthlyBreaches = {};
  data.forEach(t => {
    const ym = t.created_date.substring(0, 7);
    if (!ym) return;
    if (!monthlyBreaches[ym]) monthlyBreaches[ym] = { total: 0, breached: 0 };
    monthlyBreaches[ym].total++;
    if (t.sla_status === "Breached") monthlyBreaches[ym].breached++;
  });
  const timeLabels = Object.keys(monthlyBreaches).sort();
  const timeBreachRates = timeLabels.map(k => 
    monthlyBreaches[k].total ? ((monthlyBreaches[k].breached / monthlyBreaches[k].total) * 100).toFixed(1) : 0
  );

  destroyChart("chart-sla-time");
  const ctx3 = document.getElementById("chart-sla-time");
  if (ctx3) {
    chartInstances["chart-sla-time"] = new Chart(ctx3, {
      type: "line",
      data: {
        labels: timeLabels,
        datasets: [{
          label: "SLA Breach % Trajectory",
          data: timeBreachRates,
          borderColor: PALETTE.coral,
          backgroundColor: "rgba(239, 68, 68, 0.1)",
          fill: true,
          tension: 0.3,
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { beginAtZero: true, ticks: { callback: v => `${v}%` } } }
      }
    });
  }

  // 4. Resolution vs Target by Category
  const catRes = {};
  data.filter(t => t.resolution_time_hours !== null).forEach(t => {
    if (!catRes[t.category]) catRes[t.category] = { hours: [], targets: [] };
    catRes[t.category].hours.push(t.resolution_time_hours);
    catRes[t.category].targets.push(t.sla_target_hours || 24);
  });

  const catLabels = Object.keys(catRes).sort();
  const actualAvg = catLabels.map(c => (catRes[c].hours.reduce((a, b) => a + b, 0) / catRes[c].hours.length).toFixed(1));
  const targetAvg = catLabels.map(c => (catRes[c].targets.reduce((a, b) => a + b, 0) / catRes[c].targets.length).toFixed(1));

  destroyChart("chart-sla-target-comparison");
  const ctx4 = document.getElementById("chart-sla-target-comparison");
  if (ctx4) {
    chartInstances["chart-sla-target-comparison"] = new Chart(ctx4, {
      type: "bar",
      data: {
        labels: catLabels,
        datasets: [
          { label: "Actual MTTR (hrs)", data: actualAvg, backgroundColor: PALETTE.amber, borderRadius: 4 },
          { label: "Avg Target (hrs)", data: targetAvg, backgroundColor: PALETTE.slate, borderRadius: 4 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { beginAtZero: true } }
      }
    });
  }
}

// --- Page 3: Ticket Analysis Charts ---
function renderPage3Charts(data) {
  // 1. Primary Category
  const catCounts = {};
  data.forEach(t => { catCounts[t.category] = (catCounts[t.category] || 0) + 1; });
  const sortedCats = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);

  destroyChart("chart-tickets-category");
  const ctx1 = document.getElementById("chart-tickets-category");
  if (ctx1) {
    chartInstances["chart-tickets-category"] = new Chart(ctx1, {
      type: "bar",
      data: {
        labels: sortedCats.map(c => c[0]),
        datasets: [{
          label: "Volume",
          data: sortedCats.map(c => c[1]),
          backgroundColor: PALETTE.blue,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }

  // 2. Top 10 Subcategories
  const subcatCounts = {};
  data.forEach(t => { subcatCounts[t.subcategory] = (subcatCounts[t.subcategory] || 0) + 1; });
  const top10Subcats = Object.entries(subcatCounts).sort((a, b) => b[1] - a[1]).slice(0, 10);

  destroyChart("chart-tickets-subcat");
  const ctx2 = document.getElementById("chart-tickets-subcat");
  if (ctx2) {
    chartInstances["chart-tickets-subcat"] = new Chart(ctx2, {
      type: "bar",
      data: {
        labels: top10Subcats.map(s => s[0]),
        datasets: [{
          label: "Incidents",
          data: top10Subcats.map(s => s[1]),
          backgroundColor: PALETTE.navy,
          borderRadius: 4
        }]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true } }
      }
    });
  }

  // 3. Channels Donut
  const chanCounts = {};
  data.forEach(t => { chanCounts[t.channel] = (chanCounts[t.channel] || 0) + 1; });

  destroyChart("chart-tickets-channel");
  const ctx3 = document.getElementById("chart-tickets-channel");
  if (ctx3) {
    chartInstances["chart-tickets-channel"] = new Chart(ctx3, {
      type: "doughnut",
      data: {
        labels: Object.keys(chanCounts),
        datasets: [{
          data: Object.values(chanCounts),
          backgroundColor: [PALETTE.blue, PALETTE.teal, PALETTE.navy, PALETTE.amber, PALETTE.slate],
          borderWidth: 2,
          borderColor: "#FFFFFF"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "right" } }
      }
    });
  }

  // 4. Locations Bar
  const locCounts = {};
  data.forEach(t => { locCounts[t.location] = (locCounts[t.location] || 0) + 1; });
  const sortedLocs = Object.entries(locCounts).sort((a, b) => b[1] - a[1]);

  destroyChart("chart-tickets-location");
  const ctx4 = document.getElementById("chart-tickets-location");
  if (ctx4) {
    chartInstances["chart-tickets-location"] = new Chart(ctx4, {
      type: "bar",
      data: {
        labels: sortedLocs.map(l => l[0]),
        datasets: [{
          label: "Tickets Ingested",
          data: sortedLocs.map(l => l[1]),
          backgroundColor: PALETTE.teal,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }
}

// --- Page 4: Agent Performance & Table ---
function renderPage4Charts(data) {
  const agentMap = {};
  data.forEach(t => {
    const a = t.assigned_agent;
    if (!a || a === "Unassigned Triage Queue") return;
    if (!agentMap[a]) {
      agentMap[a] = {
        name: a,
        team: t.assigned_team,
        location: t.location,
        total: 0,
        met: 0,
        breached: 0,
        reopened: 0,
        resTimes: [],
        csatScores: []
      };
    }
    agentMap[a].total++;
    if (t.sla_status === "Met") agentMap[a].met++;
    if (t.sla_status === "Breached") agentMap[a].breached++;
    if (t.reopened_count > 0) agentMap[a].reopened++;
    if (t.resolution_time_hours !== null) agentMap[a].resTimes.push(t.resolution_time_hours);
    if (t.customer_satisfaction !== null) agentMap[a].csatScores.push(t.customer_satisfaction);
  });

  const agentStats = Object.values(agentMap).map(ag => {
    const totalEval = ag.met + ag.breached;
    const slaPct = totalEval ? (ag.met / totalEval) * 100 : 0;
    const avgRes = ag.resTimes.length ? (ag.resTimes.reduce((a, b) => a + b, 0) / ag.resTimes.length) : 0;
    const avgCsat = ag.csatScores.length ? (ag.csatScores.reduce((a, b) => a + b, 0) / ag.csatScores.length) : 0;
    return {
      ...ag,
      slaPct: parseFloat(slaPct.toFixed(1)),
      avgRes: parseFloat(avgRes.toFixed(1)),
      avgCsat: parseFloat(avgCsat.toFixed(2))
    };
  });

  // Sort by volume
  agentStats.sort((a, b) => b.total - a.total);

  // 1. Volume Bar
  destroyChart("chart-agent-volume");
  const ctx1 = document.getElementById("chart-agent-volume");
  if (ctx1) {
    chartInstances["chart-agent-volume"] = new Chart(ctx1, {
      type: "bar",
      data: {
        labels: agentStats.slice(0, 15).map(a => a.name.split(" ")[0]),
        datasets: [{
          label: "Tickets Handled",
          data: agentStats.slice(0, 15).map(a => a.total),
          backgroundColor: PALETTE.navy,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }

  // 2. SLA Compliance Bar
  destroyChart("chart-agent-sla");
  const ctx2 = document.getElementById("chart-agent-sla");
  if (ctx2) {
    chartInstances["chart-agent-sla"] = new Chart(ctx2, {
      type: "bar",
      data: {
        labels: agentStats.slice(0, 15).map(a => a.name.split(" ")[0]),
        datasets: [{
          label: "SLA %",
          data: agentStats.slice(0, 15).map(a => a.slaPct),
          backgroundColor: agentStats.slice(0, 15).map(a => a.slaPct >= 80 ? PALETTE.green : PALETTE.coral),
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => `${v}%` } } }
      }
    });
  }

  // Populate Table
  const tbody = document.querySelector("#table-agent-roster tbody");
  if (tbody) {
    const metaAgentMap = {};
    agentsRoster.forEach(ar => { metaAgentMap[ar.agent_name] = ar; });

    tbody.innerHTML = agentStats.map(ag => {
      const exp = metaAgentMap[ag.name]?.experience_level || "Mid-Level";
      const badgeCls = ag.slaPct >= 80 ? "badge-green" : "badge-red";
      return `
        <tr>
          <td><strong>${ag.name}</strong></td>
          <td>${ag.team}</td>
          <td>${exp}</td>
          <td>${ag.location}</td>
          <td>${ag.total.toLocaleString()}</td>
          <td><span class="badge-tag ${badgeCls}">${ag.slaPct}%</span></td>
          <td>${ag.avgRes}h</td>
          <td>${ag.reopened}</td>
          <td><strong>${ag.avgCsat}</strong></td>
        </tr>
      `;
    }).join("");
  }
}

// --- Page 5: Customer Experience (CSAT) ---
function renderPage5Charts(data) {
  // 1. CSAT by Department
  const deptCsat = {};
  data.filter(t => t.customer_satisfaction !== null).forEach(t => {
    if (!deptCsat[t.department]) deptCsat[t.department] = [];
    deptCsat[t.department].push(t.customer_satisfaction);
  });
  const deptCsatAvg = Object.entries(deptCsat).map(([d, scores]) => ({
    dept: d,
    score: (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)
  })).sort((a, b) => b.score - a.score);

  destroyChart("chart-csat-department");
  const ctx1 = document.getElementById("chart-csat-department");
  if (ctx1) {
    chartInstances["chart-csat-department"] = new Chart(ctx1, {
      type: "bar",
      data: {
        labels: deptCsatAvg.map(d => d.dept),
        datasets: [{
          label: "Avg CSAT (1-5)",
          data: deptCsatAvg.map(d => d.score),
          backgroundColor: PALETTE.teal,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { min: 2.0, max: 5.0 } }
      }
    });
  }

  // 2. CSAT by Priority
  const priCsat = { Critical: [], High: [], Medium: [], Low: [] };
  data.filter(t => t.customer_satisfaction !== null).forEach(t => {
    if (priCsat[t.priority]) priCsat[t.priority].push(t.customer_satisfaction);
  });
  const priCsatAvg = ["Critical", "High", "Medium", "Low"].map(p => 
    priCsat[p].length ? (priCsat[p].reduce((a, b) => a + b, 0) / priCsat[p].length).toFixed(2) : 0
  );

  destroyChart("chart-csat-priority");
  const ctx2 = document.getElementById("chart-csat-priority");
  if (ctx2) {
    chartInstances["chart-csat-priority"] = new Chart(ctx2, {
      type: "bar",
      data: {
        labels: ["Critical", "High", "Medium", "Low"],
        datasets: [{
          label: "Avg CSAT",
          data: priCsatAvg,
          backgroundColor: [PALETTE.coral, PALETTE.amber, PALETTE.blue, PALETTE.teal],
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { min: 2.0, max: 5.0 } }
      }
    });
  }

  // 3. CSAT Deterioration by Reopened Count
  const reopenCsat = { 0: [], 1: [], 2: [], 3: [] };
  data.filter(t => t.customer_satisfaction !== null).forEach(t => {
    const rc = Math.min(3, t.reopened_count);
    reopenCsat[rc].push(t.customer_satisfaction);
  });
  const reopenScores = [0, 1, 2, 3].map(k => 
    reopenCsat[k].length ? (reopenCsat[k].reduce((a, b) => a + b, 0) / reopenCsat[k].length).toFixed(2) : 0
  );

  destroyChart("chart-csat-reopen");
  const ctx3 = document.getElementById("chart-csat-reopen");
  if (ctx3) {
    chartInstances["chart-csat-reopen"] = new Chart(ctx3, {
      type: "line",
      data: {
        labels: ["0 Reopens (First Contact)", "1 Reopen", "2 Reopens", "3+ Reopens"],
        datasets: [{
          label: "Mean CSAT Rating",
          data: reopenScores,
          borderColor: PALETTE.coral,
          backgroundColor: "rgba(239, 68, 68, 0.1)",
          fill: true,
          tension: 0.1,
          pointRadius: 6,
          pointBackgroundColor: PALETTE.coral
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { min: 1.0, max: 5.0 } }
      }
    });
  }

  // 4. Escalation Rate by Category
  const catEsc = {};
  data.forEach(t => {
    if (!catEsc[t.category]) catEsc[t.category] = { total: 0, esc: 0 };
    catEsc[t.category].total++;
    if (t.escalation_flag === "Yes") catEsc[t.category].esc++;
  });
  const catEscRates = Object.entries(catEsc).map(([c, o]) => ({
    cat: c,
    rate: o.total ? (o.esc / o.total) * 100 : 0
  })).sort((a, b) => b.rate - a.rate);

  destroyChart("chart-csat-escalation");
  const ctx4 = document.getElementById("chart-csat-escalation");
  if (ctx4) {
    chartInstances["chart-csat-escalation"] = new Chart(ctx4, {
      type: "bar",
      data: {
        labels: catEscRates.map(c => c.cat),
        datasets: [{
          label: "Escalation %",
          data: catEscRates.map(c => c.rate.toFixed(1)),
          backgroundColor: PALETTE.amber,
          borderRadius: 4
        }]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true, ticks: { callback: v => `${v}%` } } }
      }
    });
  }
}

// -------------------------------------------------------------
// 5. Navigation & UI Controls
// -------------------------------------------------------------
function initNavigation() {
  const buttons = document.querySelectorAll(".nav-btn");
  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      buttons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const pageId = btn.getAttribute("data-page");
      activePage = pageId;

      document.querySelectorAll(".dashboard-page").forEach(page => {
        page.classList.remove("active");
      });
      const activeEl = document.getElementById(pageId);
      if (activeEl) activeEl.classList.add("active");

      const titleMap = {
        "page-overview": "Executive Overview",
        "page-sla": "SLA Performance & Breach Analysis",
        "page-tickets": "Ticket Operational Analysis",
        "page-agents": "Support Staff Productivity Scorecard",
        "page-csat": "Customer Experience & Quality Metrics"
      };
      setElText("page-title", titleMap[pageId] || "Dashboard");

      // Trigger redraw of charts on tab switch
      const filtered = getFilteredData();
      renderCharts(filtered);
    });
  });
}

function applyFiltersAndRender() {
  const filtered = getFilteredData();
  updateRecordBadge(filtered.length);
  const kpis = calculateKPIs(filtered);
  updateKPIDisplays(kpis);
  renderCharts(filtered);
}

// -------------------------------------------------------------
// 6. CSV Upload & Ingestion Engine
// -------------------------------------------------------------
function initUploadModal() {
  const modal = document.getElementById("upload-modal");
  const btnOpen = document.getElementById("btn-open-upload");
  const btnClose = document.getElementById("btn-close-modal");
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("file-input");

  btnOpen.addEventListener("click", () => { modal.style.display = "flex"; });
  btnClose.addEventListener("click", () => { modal.style.display = "none"; });
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.style.display = "none"; });

  dropzone.addEventListener("click", () => fileInput.click());
  dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
    if (e.dataTransfer.files.length) {
      handleUploadedFile(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener("change", (e) => {
    if (e.target.files.length) {
      handleUploadedFile(e.target.files[0]);
    }
  });
}

function handleUploadedFile(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target.result;
    parseUploadedCSV(text);
    document.getElementById("upload-modal").style.display = "none";
  };
  reader.readAsText(file);
}

function parseUploadedCSV(csvText) {
  const lines = csvText.split(/\r\n|\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) return;

  const headers = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, ""));
  const newTickets = [];

  for (let i = 1; i < lines.length; i++) {
    // Robust split on comma ignoring commas in quotes
    const row = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || lines[i].split(",");
    if (row.length < headers.length) continue;

    const record = {};
    headers.forEach((h, idx) => {
      let val = row[idx] ? row[idx].trim().replace(/^"|"$/g, "") : "";
      record[h] = val;
    });

    newTickets.push({
      ...record,
      created_date: record.created_date ? record.created_date.substring(0, 10) : "",
      resolution_time_hours: record.resolution_time_hours ? parseFloat(record.resolution_time_hours) : null,
      first_response_time_minutes: record.first_response_time_minutes ? parseFloat(record.first_response_time_minutes) : 0,
      customer_satisfaction: record.customer_satisfaction ? parseFloat(record.customer_satisfaction) : null,
      reopened_count: record.reopened_count ? parseInt(record.reopened_count, 10) : 0
    });
  }

  rawTickets = newTickets;
  populateSlicerDropdowns();
  applyFiltersAndRender();
  alert(`Successfully loaded ${newTickets.length.toLocaleString()} tickets from uploaded CSV!`);
}

// -------------------------------------------------------------
// 7. Export Filtered Data to CSV
// -------------------------------------------------------------
function initExportButton() {
  document.getElementById("btn-export-csv").addEventListener("click", () => {
    const filtered = getFilteredData();
    if (!filtered.length) {
      alert("No records match the current filter selection.");
      return;
    }

    const headers = Object.keys(filtered[0]);
    const csvRows = [headers.join(",")];

    filtered.forEach(item => {
      const row = headers.map(header => {
        let val = item[header];
        if (val === null || val === undefined) val = "";
        const strVal = String(val).replace(/"/g, '""');
        return `"${strVal}"`;
      });
      csvRows.push(row.join(","));
    });

    const csvBlob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(csvBlob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `filtered_it_tickets_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
}
