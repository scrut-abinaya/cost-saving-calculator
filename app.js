/* ============================================================
   Scrut Compliance Cost Reduction Calculator — Application Logic
   ============================================================ */

// --- Scenario Data (embedded from CSV) ---
const SCENARIOS = [
  {
    scenario_id: "OS1_FW1", org_size_label: "0-100", framework_scope: "1 framework",
    engineering_effort_factor: 1.0, grc_effort_factor: 1.0, security_effort_factor: 1.0, consultant_effort_factor: 1.0,
    engineering_hours_before_scaled: 220.0, grc_hours_before_scaled: 450.0,
    security_hours_before_scaled_excl_audit: 160.0, audit_remediation_hours_before: 20,
    engineering_reduction_rate: 0.55, grc_reduction_rate: 0.6, security_reduction_rate: 0.35, consultant_reduction_rate: 0.45, audit_remediation_reduction_rate: 0.35,
    engineering_labor_before_usd: 15865.38, engineering_labor_after_usd: 7139.42,
    grc_labor_before_usd: 27043.27, grc_labor_after_usd: 10817.31,
    security_labor_before_usd: 11682.69, security_labor_after_usd: 7593.75,
    consultant_spend_before_usd: 22000.0, consultant_spend_after_usd: 12100.0,
    total_before_usd: 76591.35, total_after_excl_subscription_usd: 37650.48,
    gross_savings_usd: 38940.87, gross_reduction_pct: 0.5084,
    scrut_subscription_default_usd: 15000, net_savings_usd: 23940.87, net_reduction_pct: 0.3126,
  },
  {
    scenario_id: "OS1_FW2", org_size_label: "0-100", framework_scope: "2-3 frameworks",
    engineering_effort_factor: 1.15, grc_effort_factor: 1.35, security_effort_factor: 1.2, consultant_effort_factor: 1.25,
    engineering_hours_before_scaled: 253.0, grc_hours_before_scaled: 607.5,
    security_hours_before_scaled_excl_audit: 192.0, audit_remediation_hours_before: 35,
    engineering_reduction_rate: 0.55, grc_reduction_rate: 0.6, security_reduction_rate: 0.35, consultant_reduction_rate: 0.45, audit_remediation_reduction_rate: 0.35,
    engineering_labor_before_usd: 18245.19, engineering_labor_after_usd: 8210.34,
    grc_labor_before_usd: 36508.41, grc_labor_after_usd: 14603.37,
    security_labor_before_usd: 14733.17, security_labor_after_usd: 9576.56,
    consultant_spend_before_usd: 27500.0, consultant_spend_after_usd: 15125.0,
    total_before_usd: 96986.78, total_after_excl_subscription_usd: 47515.26,
    gross_savings_usd: 49471.51, gross_reduction_pct: 0.5101,
    scrut_subscription_default_usd: 15000, net_savings_usd: 34471.51, net_reduction_pct: 0.3554,
  },
  {
    scenario_id: "OS1_FW3", org_size_label: "0-100", framework_scope: "4+ frameworks",
    engineering_effort_factor: 1.25, grc_effort_factor: 1.6, security_effort_factor: 1.4, consultant_effort_factor: 1.5,
    engineering_hours_before_scaled: 275.0, grc_hours_before_scaled: 720.0,
    security_hours_before_scaled_excl_audit: 224.0, audit_remediation_hours_before: 50,
    engineering_reduction_rate: 0.55, grc_reduction_rate: 0.6, security_reduction_rate: 0.35, consultant_reduction_rate: 0.45, audit_remediation_reduction_rate: 0.35,
    engineering_labor_before_usd: 19831.73, engineering_labor_after_usd: 8924.28,
    grc_labor_before_usd: 43269.23, grc_labor_after_usd: 17307.69,
    security_labor_before_usd: 17783.65, security_labor_after_usd: 11559.38,
    consultant_spend_before_usd: 33000.0, consultant_spend_after_usd: 18150.0,
    total_before_usd: 113884.62, total_after_excl_subscription_usd: 55941.35,
    gross_savings_usd: 57943.27, gross_reduction_pct: 0.5088,
    scrut_subscription_default_usd: 15000, net_savings_usd: 42943.27, net_reduction_pct: 0.3771,
  },
  {
    scenario_id: "OS2_FW1", org_size_label: "100-500", framework_scope: "1 framework",
    engineering_effort_factor: 1.0, grc_effort_factor: 1.0, security_effort_factor: 1.0, consultant_effort_factor: 1.0,
    engineering_hours_before_scaled: 500.0, grc_hours_before_scaled: 960.0,
    security_hours_before_scaled_excl_audit: 380.0, audit_remediation_hours_before: 40,
    engineering_reduction_rate: 0.55, grc_reduction_rate: 0.6, security_reduction_rate: 0.35, consultant_reduction_rate: 0.45, audit_remediation_reduction_rate: 0.35,
    engineering_labor_before_usd: 36057.69, engineering_labor_after_usd: 16225.96,
    grc_labor_before_usd: 57692.31, grc_labor_after_usd: 23076.92,
    security_labor_before_usd: 27259.62, security_labor_after_usd: 17718.75,
    consultant_spend_before_usd: 45000.0, consultant_spend_after_usd: 24750.0,
    total_before_usd: 166009.62, total_after_excl_subscription_usd: 81771.63,
    gross_savings_usd: 84237.98, gross_reduction_pct: 0.5074,
    scrut_subscription_default_usd: 28000, net_savings_usd: 56237.98, net_reduction_pct: 0.3388,
  },
  {
    scenario_id: "OS2_FW2", org_size_label: "100-500", framework_scope: "2-3 frameworks",
    engineering_effort_factor: 1.15, grc_effort_factor: 1.35, security_effort_factor: 1.2, consultant_effort_factor: 1.25,
    engineering_hours_before_scaled: 575.0, grc_hours_before_scaled: 1296.0,
    security_hours_before_scaled_excl_audit: 456.0, audit_remediation_hours_before: 65,
    engineering_reduction_rate: 0.55, grc_reduction_rate: 0.6, security_reduction_rate: 0.35, consultant_reduction_rate: 0.45, audit_remediation_reduction_rate: 0.35,
    engineering_labor_before_usd: 41466.35, engineering_labor_after_usd: 18659.86,
    grc_labor_before_usd: 77884.62, grc_labor_after_usd: 31153.85,
    security_labor_before_usd: 33814.9, security_labor_after_usd: 21979.69,
    consultant_spend_before_usd: 56250.0, consultant_spend_after_usd: 30937.5,
    total_before_usd: 209415.87, total_after_excl_subscription_usd: 102730.89,
    gross_savings_usd: 106684.98, gross_reduction_pct: 0.5094,
    scrut_subscription_default_usd: 28000, net_savings_usd: 78684.98, net_reduction_pct: 0.3757,
  },
  {
    scenario_id: "OS2_FW3", org_size_label: "100-500", framework_scope: "4+ frameworks",
    engineering_effort_factor: 1.25, grc_effort_factor: 1.6, security_effort_factor: 1.4, consultant_effort_factor: 1.5,
    engineering_hours_before_scaled: 625.0, grc_hours_before_scaled: 1536.0,
    security_hours_before_scaled_excl_audit: 532.0, audit_remediation_hours_before: 90,
    engineering_reduction_rate: 0.55, grc_reduction_rate: 0.6, security_reduction_rate: 0.35, consultant_reduction_rate: 0.45, audit_remediation_reduction_rate: 0.35,
    engineering_labor_before_usd: 45072.12, engineering_labor_after_usd: 20282.45,
    grc_labor_before_usd: 92307.69, grc_labor_after_usd: 36923.08,
    security_labor_before_usd: 40370.19, security_labor_after_usd: 26240.63,
    consultant_spend_before_usd: 67500.0, consultant_spend_after_usd: 37125.0,
    total_before_usd: 245250.0, total_after_excl_subscription_usd: 120571.15,
    gross_savings_usd: 124678.85, gross_reduction_pct: 0.5084,
    scrut_subscription_default_usd: 28000, net_savings_usd: 96678.85, net_reduction_pct: 0.3942,
  },
  {
    scenario_id: "OS3_FW1", org_size_label: "500+", framework_scope: "1 framework",
    engineering_effort_factor: 1.0, grc_effort_factor: 1.0, security_effort_factor: 1.0, consultant_effort_factor: 1.0,
    engineering_hours_before_scaled: 960.0, grc_hours_before_scaled: 1380.0,
    security_hours_before_scaled_excl_audit: 640.0, audit_remediation_hours_before: 65,
    engineering_reduction_rate: 0.55, grc_reduction_rate: 0.6, security_reduction_rate: 0.35, consultant_reduction_rate: 0.45, audit_remediation_reduction_rate: 0.35,
    engineering_labor_before_usd: 69230.77, engineering_labor_after_usd: 31153.85,
    grc_labor_before_usd: 82932.69, grc_labor_after_usd: 33173.08,
    security_labor_before_usd: 45757.21, security_labor_after_usd: 29742.19,
    consultant_spend_before_usd: 72000.0, consultant_spend_after_usd: 39600.0,
    total_before_usd: 269920.67, total_after_excl_subscription_usd: 133669.11,
    gross_savings_usd: 136251.56, gross_reduction_pct: 0.5048,
    scrut_subscription_default_usd: 45000, net_savings_usd: 91251.56, net_reduction_pct: 0.3381,
  },
  {
    scenario_id: "OS3_FW2", org_size_label: "500+", framework_scope: "2-3 frameworks",
    engineering_effort_factor: 1.15, grc_effort_factor: 1.35, security_effort_factor: 1.2, consultant_effort_factor: 1.25,
    engineering_hours_before_scaled: 1104.0, grc_hours_before_scaled: 1863.0,
    security_hours_before_scaled_excl_audit: 768.0, audit_remediation_hours_before: 100,
    engineering_reduction_rate: 0.55, grc_reduction_rate: 0.6, security_reduction_rate: 0.35, consultant_reduction_rate: 0.45, audit_remediation_reduction_rate: 0.35,
    engineering_labor_before_usd: 79615.38, engineering_labor_after_usd: 35826.92,
    grc_labor_before_usd: 111959.13, grc_labor_after_usd: 44783.65,
    security_labor_before_usd: 56336.54, security_labor_after_usd: 36618.75,
    consultant_spend_before_usd: 90000.0, consultant_spend_after_usd: 49500.0,
    total_before_usd: 337911.06, total_after_excl_subscription_usd: 166729.33,
    gross_savings_usd: 171181.73, gross_reduction_pct: 0.5066,
    scrut_subscription_default_usd: 45000, net_savings_usd: 126181.73, net_reduction_pct: 0.3734,
  },
  {
    scenario_id: "OS3_FW3", org_size_label: "500+", framework_scope: "4+ frameworks",
    engineering_effort_factor: 1.25, grc_effort_factor: 1.6, security_effort_factor: 1.4, consultant_effort_factor: 1.5,
    engineering_hours_before_scaled: 1200.0, grc_hours_before_scaled: 2208.0,
    security_hours_before_scaled_excl_audit: 896.0, audit_remediation_hours_before: 150,
    engineering_reduction_rate: 0.55, grc_reduction_rate: 0.6, security_reduction_rate: 0.35, consultant_reduction_rate: 0.45, audit_remediation_reduction_rate: 0.35,
    engineering_labor_before_usd: 86538.46, engineering_labor_after_usd: 38942.31,
    grc_labor_before_usd: 132692.31, grc_labor_after_usd: 53076.92,
    security_labor_before_usd: 67889.42, security_labor_after_usd: 44128.12,
    consultant_spend_before_usd: 108000.0, consultant_spend_after_usd: 59400.0,
    total_before_usd: 395120.19, total_after_excl_subscription_usd: 195547.36,
    gross_savings_usd: 199572.84, gross_reduction_pct: 0.5051,
    scrut_subscription_default_usd: 45000, net_savings_usd: 154572.84, net_reduction_pct: 0.3912,
  },
];

// --- State ---
let state = {
  orgSize: "0-100",
  frameworkScope: "1 framework",
  subscriptionOverride: null, // null means use default
};

let chart = null;

// --- Formatting Helpers ---
function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPercent(value) {
  return `${Math.round(value * 100)}%`;
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1,
  }).format(value);
}

// --- Scenario Lookup ---
function getScenario() {
  return SCENARIOS.find(
    (s) =>
      s.org_size_label === state.orgSize &&
      s.framework_scope === state.frameworkScope
  );
}

// --- Computed Values ---
function getComputedValues(scenario) {
  const subscription =
    state.subscriptionOverride !== null
      ? state.subscriptionOverride
      : scenario.scrut_subscription_default_usd;

  const totalBefore = scenario.total_before_usd;
  const totalAfterExclSub = scenario.total_after_excl_subscription_usd;
  const grossSavings = scenario.gross_savings_usd;
  const grossReductionPct = scenario.gross_reduction_pct;

  const totalAfterInclSub = totalAfterExclSub + subscription;
  const netSavings = totalBefore - totalAfterInclSub;
  const netReductionPct = netSavings / totalBefore;
  const roiMultiple = netSavings / subscription;

  return {
    subscription,
    totalBefore,
    totalAfterExclSub,
    grossSavings,
    grossReductionPct,
    totalAfterInclSub,
    netSavings,
    netReductionPct,
    roiMultiple,
  };
}

// --- DOM Update Helpers ---
function animateValue(el) {
  el.classList.remove("value-update");
  // Force reflow
  void el.offsetWidth;
  el.classList.add("value-update");
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el && el.textContent !== text) {
    el.textContent = text;
    animateValue(el);
  }
}

// --- Segmented Control Setup ---
function setupSegmentedControls() {
  // Org size buttons
  document.querySelectorAll("[data-org-size]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll("[data-org-size]")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.orgSize = btn.dataset.orgSize;
      state.subscriptionOverride = null; // Reset override on scenario change
      updateUI();
    });
  });

  // Framework scope buttons
  document.querySelectorAll("[data-framework]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll("[data-framework]")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.frameworkScope = btn.dataset.framework;
      state.subscriptionOverride = null; // Reset override on scenario change
      updateUI();
    });
  });

  // Subscription input
  const subInput = document.getElementById("subscription-input");
  subInput.addEventListener("input", () => {
    const raw = subInput.value.replace(/[^0-9]/g, "");
    const val = parseInt(raw, 10);
    if (!isNaN(val) && val >= 0) {
      state.subscriptionOverride = val;
    } else if (raw === "") {
      state.subscriptionOverride = null;
    }
    updateUI(true); // skipSubscriptionUpdate = true
  });

  // Format subscription on blur
  subInput.addEventListener("blur", () => {
    const scenario = getScenario();
    const computed = getComputedValues(scenario);
    subInput.value = computed.subscription.toLocaleString("en-US");
  });

  // Reset button
  document.getElementById("btn-reset").addEventListener("click", () => {
    state.subscriptionOverride = null;
    updateUI();
  });
}

// --- Update UI ---
function updateUI(skipSubscriptionUpdate = false) {
  const scenario = getScenario();
  const computed = getComputedValues(scenario);

  // Update subscription input (unless user is typing)
  if (!skipSubscriptionUpdate) {
    const subInput = document.getElementById("subscription-input");
    subInput.value = computed.subscription.toLocaleString("en-US");
  }

  // KPI Cards
  setText("kpi-net-savings", formatCurrency(computed.netSavings));
  setText("kpi-net-pct", `↓ ${formatPercent(computed.netReductionPct)} reduction after subscription`);

  setText("kpi-gross-savings", formatCurrency(computed.grossSavings));
  setText("kpi-gross-pct", `↓ ${formatPercent(computed.grossReductionPct)} reduction before subscription`);

  setText("kpi-before", formatCurrency(computed.totalBefore));
  setText("kpi-after", formatCurrency(computed.totalAfterInclSub));

  // ROI Multiple
  setText("roi-multiple", `$${computed.roiMultiple.toFixed(1)}`);

  // Update chart
  updateChart(scenario);

  // Update effort table
  updateEffortTable(scenario);
}

// --- Chart ---
function createChart(scenario) {
  const ctx = document.getElementById("cost-chart").getContext("2d");

  const gradient1 = ctx.createLinearGradient(0, 0, 0, 360);
  gradient1.addColorStop(0, "#1A3F7A");
  gradient1.addColorStop(1, "#102B56");

  const gradient2 = ctx.createLinearGradient(0, 0, 0, 360);
  gradient2.addColorStop(0, "#42A5F5");
  gradient2.addColorStop(1, "#1E88E5");

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Engineering Labor", "GRC Labor", "Security Labor", "Consultant Spend"],
      datasets: [
        {
          label: "Before Scrut",
          data: [
            scenario.engineering_labor_before_usd,
            scenario.grc_labor_before_usd,
            scenario.security_labor_before_usd,
            scenario.consultant_spend_before_usd,
          ],
          backgroundColor: gradient1,
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.7,
          categoryPercentage: 0.65,
        },
        {
          label: "After Scrut",
          data: [
            scenario.engineering_labor_after_usd,
            scenario.grc_labor_after_usd,
            scenario.security_labor_after_usd,
            scenario.consultant_spend_after_usd,
          ],
          backgroundColor: gradient2,
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.7,
          categoryPercentage: 0.65,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 600,
        easing: "easeInOutQuart",
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: "#102033",
          titleFont: { family: "Inter", size: 13, weight: "600" },
          bodyFont: { family: "Inter", size: 13 },
          padding: 12,
          cornerRadius: 8,
          displayColors: true,
          boxPadding: 4,
          callbacks: {
            label: function (context) {
              return `${context.dataset.label}: ${formatCurrency(context.parsed.y)}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            font: { family: "Inter", size: 12, weight: "500" },
            color: "#607089",
          },
          border: {
            display: false,
          },
        },
        y: {
          grid: {
            color: "#EEF2F8",
            drawBorder: false,
          },
          ticks: {
            font: { family: "Inter", size: 11 },
            color: "#607089",
            callback: function (value) {
              if (value >= 1000) {
                return "$" + (value / 1000).toFixed(0) + "k";
              }
              return "$" + value;
            },
            maxTicksLimit: 6,
          },
          border: {
            display: false,
          },
          beginAtZero: true,
        },
      },
    },
  });
}

function updateChart(scenario) {
  if (!chart) {
    createChart(scenario);
    return;
  }

  chart.data.datasets[0].data = [
    scenario.engineering_labor_before_usd,
    scenario.grc_labor_before_usd,
    scenario.security_labor_before_usd,
    scenario.consultant_spend_before_usd,
  ];
  chart.data.datasets[1].data = [
    scenario.engineering_labor_after_usd,
    scenario.grc_labor_after_usd,
    scenario.security_labor_after_usd,
    scenario.consultant_spend_after_usd,
  ];
  chart.update("active");
}

// --- Effort Table ---
function updateEffortTable(scenario) {
  const tbody = document.getElementById("effort-tbody");

  const rows = [
    {
      team: "Engineering",
      factor: scenario.engineering_effort_factor.toFixed(2) + "×",
      before: formatNumber(scenario.engineering_hours_before_scaled) + " hrs",
      rate: formatPercent(scenario.engineering_reduction_rate),
    },
    {
      team: "GRC",
      factor: scenario.grc_effort_factor.toFixed(2) + "×",
      before: formatNumber(scenario.grc_hours_before_scaled) + " hrs",
      rate: formatPercent(scenario.grc_reduction_rate),
    },
    {
      team: "Security",
      factor: scenario.security_effort_factor.toFixed(2) + "×",
      before: formatNumber(scenario.security_hours_before_scaled_excl_audit) + " hrs",
      rate: formatPercent(scenario.security_reduction_rate),
    },
    {
      team: "Consultant",
      factor: scenario.consultant_effort_factor.toFixed(2) + "×",
      before: formatCurrency(scenario.consultant_spend_before_usd),
      rate: formatPercent(scenario.consultant_reduction_rate),
    },
  ];

  tbody.innerHTML = rows
    .map(
      (r) => `
    <tr>
      <td class="effort-table__team">${r.team}</td>
      <td class="effort-table__factor">${r.factor}</td>
      <td class="effort-table__hours">${r.before}</td>
      <td><span class="effort-table__rate effort-table__rate--${parseFloat(r.rate) >= 50 ? "high" : "medium"}">${r.rate}</span></td>
    </tr>
  `
    )
    .join("");
}

// --- Initialize ---
document.addEventListener("DOMContentLoaded", () => {
  setupSegmentedControls();
  updateUI();

  // Add entrance animations
  const animateEls = document.querySelectorAll(".animate-in");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.animationPlayState = "running";
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  animateEls.forEach((el) => {
    el.style.animationPlayState = "paused";
    observer.observe(el);
  });
});
