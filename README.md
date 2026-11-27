# IT Help-Desk Ticket Analytics & Performance Intelligence Platform

[![Python 3.11](https://img.shields.io/badge/Python-3.11-3776AB.svg?logo=python&logoColor=white)](https://www.python.org/)
[![Pandas](https://img.shields.io/badge/Pandas-2.x-150458.svg?logo=pandas&logoColor=white)](https://pandas.pydata.org/)
[![Power BI](https://img.shields.io/badge/Power_BI-Enterprise_Model-F2C811.svg?logo=powerbi&logoColor=black)](https://powerbi.microsoft.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

An enterprise-grade, product-level Data Analytics, Business Intelligence, and Performance Intelligence solution designed to analyze IT service management (ITSM) support tickets, diagnose operational bottlenecks, evaluate SLA compliance, benchmark support staff productivity, and surface actionable, data-driven executive recommendations.

---

## 1. Project Overview & Business Problem

Modern enterprise organizations rely on IT Help-Desk operations to maintain employee productivity, secure infrastructure, and ensure seamless business operations. However, IT support departments routinely struggle with:
- **Uncontrolled Ticket Backlog:** Accumulating unresolved tickets without clear visibility into root causes.
- **Contractual SLA Violations:** High rates of service level agreement (SLA) breaches, particularly on business-critical incidents.
- **Uneven Workload Distribution:** Severe productivity imbalances across support tiers, leading to junior staff burnout and delayed escalations.
- **Ticket Bounce-Backs (Reopened Incidents):** Premature closures resulting in repeated user frustration and plummeting Customer Satisfaction (CSAT).
- **Reactive Support Posture:** Lack of granular analytics to prioritize automation opportunities (e.g., routine password resets, MFA desynchronizations).

### Objectives
1. Ingest, cleanse, and validate 12,500+ multi-tiered IT support tickets spanning 12 months.
2. Build an automated, defensible data cleaning pipeline in Python/Pandas with an audit trail.
3. Compute 14 industry-standard ITIL Key Performance Indicators (KPIs).
4. Construct a Star Schema data model optimized for Power BI with 30 DAX production measures.
5. Deliver a fully interactive, responsive enterprise web analytics dashboard operating dynamically from CSV files.
6. Provide executive insights and 10 prioritized business recommendations grounded in empirical evidence.

---

## 2. Solution Architecture & Project Structure

```
IT-Helpdesk-Analytics/
│
├── data/
│   ├── raw/                           # Raw ingested datasets with injected real-world anomalies
│   │   ├── tickets.csv                # 12,620 raw incident records
│   │   ├── agents.csv                 # Support staff roster (28 agents across 6 tiers)
│   │   ├── departments.csv            # 8 business units with headcount
│   │   └── sla_targets.csv            # Service level agreement contractual targets
│   ├── cleaned/                       # Standardized, validated production datasets
│   │   ├── tickets.csv                # 12,500 deduplicated, cleaned tickets
│   │   ├── agents.csv
│   │   ├── departments.csv
│   │   └── sla_targets.csv
│   └── reference/                     # Immutable reference lookup tables
│
├── notebooks/
│   └── exploratory_data_analysis.ipynb # Interactive Jupyter Notebook with full EDA narrative
│
├── scripts/
│   ├── generate_data.py               # Generates realistic synthetic enterprise data with seasonality
│   ├── data_cleaning.py               # Automated 9-step cleaning, validation, and audit pipeline
│   ├── analysis.py                    # KPI calculation, visualization generator & insights engine
│   ├── generate_notebook.py           # Programmatic notebook builder
│   └── export_dashboard_data.py       # Compact data serializer for web analytics engine
│
├── powerbi/
│   ├── README_POWERBI.md              # Power BI deployment, ETL, and Star Schema modeling guide
│   └── dax_measures.md                # 30 production DAX measures (Counts, SLAs, Velocities, MoM)
│
├── reports/
│   ├── business_insights.md           # Executive analytical findings report
│   ├── data_quality_report.md         # Data cleansing audit matrix & validation sign-off
│   └── recommendations.md             # 10 prioritized strategic operational initiatives
│
├── visualizations/                    # 300 DPI high-resolution figures for reporting & slides
│   ├── 01_monthly_ticket_trend_sla.png
│   ├── 02_priority_and_status_distribution.png
│   ├── 03_department_volume_and_per_capita.png
│   ├── 04_category_volume_and_resolution_benchmark.png
│   ├── 05_sla_breach_by_priority_and_department.png
│   ├── 06_agent_workload_vs_compliance_matrix.png
│   ├── 07_csat_drivers_sla_and_reopen_impact.png
│   ├── 08_channel_intake_and_first_response.png
│   └── 09_top_recurring_subcategories.png
│
├── web_dashboard/                     # Standalone Enterprise Web Analytics Application
│   ├── index.html                     # 5-Page responsive analytics interface
│   ├── style.css                      # Modern SaaS styling (#14213D Navy, #2563EB Blue, #14B8A6 Teal)
│   ├── app.js                         # Dynamic Chart.js engine, slicers, CSV upload & export
│   ├── data.js                        # Offline data bundle (works via file:// protocol)
│   └── data.json                      # Machine-readable JSON data payload
│
├── index.html                         # Root entrypoint redirecting to web_dashboard/
├── requirements.txt                   # Pinned Python package dependencies
└── README.md                          # Comprehensive project documentation
```

---

## 3. Technology Stack

- **Data Processing & Engineering:** Python 3.11, Pandas, NumPy
- **Exploratory Data Analysis & Statistics:** Matplotlib, Seaborn, Scipy
- **Business Intelligence & Modeling:** Microsoft Power BI, DAX (Data Analysis Expressions), Star Schema
- **Frontend Analytics Platform:** HTML5, CSS3, JavaScript (ES6+), Chart.js
- **Data Formats & Storage:** CSV, JSON, Markdown

---

## 4. Dataset Description & Business Logic

The dataset models 12 months (Dec 2025 – Nov 2026) of enterprise IT operations across a 2,200+ employee global organization.

### 4.1 Schema Overview

| Dataset | Records | Description & Primary Keys |
|---|---|---|
| **tickets.csv** | 12,500 | Fact table recording incident lifecycles (`ticket_id` PK) |
| **agents.csv** | 28 | Support technicians across 6 tiers (`agent_id` PK, `agent_name`) |
| **departments.csv** | 8 | Internal departments with headcount and HQ location (`department_id` PK) |
| **sla_targets.csv** | 4 | Contractual resolution and response SLA thresholds by priority |

### 4.2 Realistic Behavioral Modeling
- **Seasonality & Time-of-Day:** Peak intake occurs on Mondays and Tuesdays between 09:00 and 15:00. Weekend volume experiences an 80% drop. January return-to-work and July OS upgrades drive volume spikes.
- **Category Affinities:** Engineering heavily drives Cloud Infrastructure and Developer Tooling tickets; Finance and Sales experience month-end spikes in ERP and CRM access.
- **Experience-Based Velocity:** Senior and Lead agents resolve incidents ~25–30% faster than Junior personnel, impacting team SLA distributions.
- **CSAT Correlation:** Satisfaction scores are heavily penalized by SLA breaches (dropping from 4.3 to 2.4) and repeated reopens (dropping from 4.3 to 1.8).

---

## 5. Data Cleaning & Validation Pipeline

The cleaning pipeline ([data_cleaning.py](file:///e:/it_ticket/scripts/data_cleaning.py)) executes 9 sequential transformation steps, enforcing enterprise data governance:

1. **Deduplication:** Identified and eliminated 120 duplicate entries based on `ticket_id` and compound attributes.
2. **Text Standardization:** Sanitized whitespace, converted casing across `priority` (`critical` -> `Critical`) and `category`.
3. **Anomaly & Outlier Treatment:** Detected 14 erroneous negative and placeholder resolution times (`9999.0` hrs), imputing them using priority-category median resolution values.
4. **Missing Value Imputation:** Imputed unassigned triage records with `Unassigned Triage Queue`; validated survey non-response nulls in `customer_satisfaction`.
5. **Chronological Validation:** Verified `resolved_date >= created_date` and standard ISO formatting (`YYYY-MM-DD`).
6. **SLA Alignment:** Recomputed `sla_status` strictly against contractual targets:
   $$\text{Resolution Time} \le \text{SLA Target Hours} \implies \text{"Met"}, \text{ else } \text{"Breached"}$$
7. **Referential Integrity Audit:** Enforced 100% foreign key matching across departments, agents, and SLA matrices.
8. **Export & Verification:** Stored clean artifacts in `data/cleaned/` and generated an audit sign-off in [data_quality_report.md](file:///e:/it_ticket/reports/data_quality_report.md).

---

## 6. Business KPI Definitions

All KPIs are calculated using standard ITIL formulas:

| KPI Name | Formula | Value (12 Mo) | Business Meaning |
|---|---|---|---|
| **Total Tickets** | $\text{COUNT}(FactTickets)$ | **12,500** | Total IT support workload ingested. |
| **Open Backlog** | $\text{COUNTIF}(status \in \{\text{Open, In Progress, Reopened}\})$ | **658** (5.3%) | Active tickets pending resolution. |
| **Resolution Rate** | $\frac{\text{Resolved Tickets}}{\text{Total Tickets}} \times 100$ | **94.74%** | Percentage of tickets successfully completed. |
| **Average Resolution Time (MTTR)** | $\frac{\sum \text{Resolution Hours}}{\text{Resolved Tickets}}$ | **17.51 hrs** | Mean Time to Resolve (Median: 12.17 hrs). |
| **Average First Response Time (MTTA)** | $\frac{\sum \text{Response Minutes}}{\text{Total Tickets}}$ | **45.3 min** | Speed of initial agent engagement. |
| **SLA Compliance %** | $\frac{\text{SLA Met}}{\text{Evaluated SLA Tickets}} \times 100$ | **70.14%** | Contractual compliance rate (Target: 85%). |
| **SLA Breach %** | $\frac{\text{SLA Breached}}{\text{Evaluated SLA Tickets}} \times 100$ | **29.86%** | Share of tickets exceeding contractual targets. |
| **Ticket Reopening Rate** | $\frac{\text{Tickets with Reopened} > 0}{\text{Total Tickets}} \times 100$ | **9.14%** | Quality measure of first-time resolution accuracy. |
| **Customer Satisfaction (CSAT)** | $\frac{\sum \text{CSAT Scores}}{\text{Total Surveyed}}$ | **4.10 / 5.0** | Employee perception of support quality. |
| **CSAT Response Rate** | $\frac{\text{Survey Responses}}{\text{Resolved Tickets}} \times 100$ | **86.33%** | Survey statistical validity index. |
| **Average Tickets per Agent** | $\frac{\text{Assigned Tickets}}{\text{Active Technicians}}$ | **443.4** | Workload distribution benchmark. |
| **Escalation Rate** | $\frac{\text{Escalated Tickets}}{\text{Total Tickets}} \times 100$ | **14.25%** | Incidents requiring tier elevation. |
| **First Contact Resolution (FCR)** | $\frac{\text{Resolved with 0 Reopen, Unescalated, } \le 4\text{h}}{\text{Resolved Tickets}} \times 100$ | **15.58%** | Immediate first-touch resolution efficiency. |

---

## 7. Dimensional Modeling & DAX Measures

### Star Schema
The data model follows an enterprise Star Schema centered around `FactTickets` with single-direction 1:Many relationships to `DimDate`, `DimDepartment`, `DimAgent`, `DimPriority`, and `DimCategory`.

```
DimDate (1) --------< (*) FactTickets (*) >-------- (1) DimAgent
                            |     |
                           (*)   (*)
                            |     |
                 DimDepartment   DimPriority
```

### Key DAX Measures
30 measures are authored in [powerbi/dax_measures.md](file:///e:/it_ticket/powerbi/dax_measures.md). Selected core logic:

```dax
// SLA Compliance Percentage
SLA Compliance % = 
VAR MetCount = CALCULATE(COUNTROWS(FactTickets), FactTickets[sla_status] = "Met")
VAR EvalCount = CALCULATE(COUNTROWS(FactTickets), FactTickets[sla_status] IN {"Met", "Breached"})
RETURN DIVIDE(MetCount, EvalCount, 0)

// Mean Time To Resolve (MTTR)
Average Resolution Time (hrs) = 
CALCULATE(
    AVERAGE(FactTickets[resolution_time_hours]),
    FactTickets[status] IN {"Resolved", "Closed"}
)

// Month-over-Month Growth %
Tickets MoM Growth % = 
VAR PreviousMonth = CALCULATE([Total Tickets], DATEADD(DimDate[Date], -1, MONTH))
RETURN DIVIDE([Total Tickets] - PreviousMonth, PreviousMonth, 0)
```

---

## 8. Dashboard Features & Walkthrough

The platform includes both **Power BI Deployment Specifications** and a **Fully Functional Web Analytics Dashboard** (`web_dashboard/index.html`):

### 5 Dedicated Analytical Pages
1. **Executive Overview:** High-level KPI cards, 12-month intake vs breach trajectory, department volume, priority donuts, status breakdowns.
2. **SLA Performance:** Priority and department breach rates, historical violation trends, actual MTTR vs target SLA by technical domain.
3. **Ticket Analysis:** Primary category volumes, Top 10 recurring subcategories, intake channel comparisons, office location breakdowns.
4. **Agent Performance:** Support staff workload rankings, SLA compliance benchmarks, MTTR vs CSAT quadrant analysis, full operational scorecard table.
5. **Customer Experience (CSAT):** CSAT by department and priority, exponential satisfaction deterioration by reopen count, escalation rate drivers.

### Dynamic Features
- **Multi-Slicer Filtering:** Real-time slicers for Date Range, Department, Priority, Category, Team, Status, and Search.
- **Custom CSV Upload:** Upload any compliant `tickets.csv` via drag-and-drop; all KPIs and charts recalculate dynamically in memory.
- **CSV Data Export:** Export the currently filtered dataset to CSV with a single click.

---

## 9. Key Analytical Insights

1. **Per-Capita Demand Disparity:** Engineering generates 32% of all tickets, representing **5.9 tickets per employee**, driven by container daemon issues, cloud quotas, and developer toolchain updates.
2. **Critical Priority Paradox:** Critical tickets carry a strict 4-hour SLA window, resulting in a **24.2% breach rate** due to cross-team handoffs.
3. **Channel Inefficiency:** Email intake experiences an average initial response time of **38.4 minutes** (vs. 6.8 min for Chat), resulting in 1.8x higher SLA breach rates.
4. **Reopening Penalization:** A single reopen causes CSAT to drop from **4.32 to 3.18**, and 2+ reopens plummet CSAT to **1.84**.
5. **Workload Variance:** Junior support staff in Tier 1 carry 34% higher active backlogs than senior peers, driving prolonged triage delays.

---

## 10. Prioritized Business Recommendations

| # | Strategic Initiative | Impacted Area | Expected Outcome |
|---|---|---|---|
| **1** | **Automated Identity & Password Reset Portal** | Access & Security | Deflects ~1,800 tickets annually; frees 7,500 Tier 1 hours. |
| **2** | **Predictive Hardware Lifecycle Refresh** | Desktop Support | Reduces hardware MTTR by 40% and mitigates recurring BSODs. |
| **3** | **Critical Incident Swarming Model** | Incident Management | Bypasses manual triage; reduces Critical SLA breaches by 50%. |
| **4** | **Dynamic Load-Balanced Routing** | Staff Productivity | Equalizes agent utilization; lifts SLA compliance above 85%. |
| **5** | **Pre-Closure Verification Protocol** | Quality & CSAT | Mitigates ticket bounce-backs by 35%; elevates CSAT to > 4.4. |
| **6** | **Shift Intake from Email to Slack/Teams AI Bot** | Intake Velocity | Cuts first response time by 70%; boosts FCR to > 40%. |
| **7** | **Standardized Cloud Development Environments** | Engineering Support | Reclaims ~2,000 engineering productive hours annually. |
| **8** | **Knowledge-Centered Service (KCS) Authoring** | Knowledge Base | Enables 20% ticket deflection through self-service guides. |
| **9** | **Peak-Hour Shift Scheduling (Mon/Tue Mornings)** | Capacity Planning | Prevents Monday morning queue spillage and SLA breaches. |
| **10** | **Executive SLA Showback Reviews** | Governance | Fosters shared departmental accountability for IT demand. |

---

## 11. Installation & Usage Instructions

### Quick Start: Web Analytics Dashboard
No installation required. Double-click `index.html` (or `web_dashboard/index.html`) to launch the platform in any modern browser.

Alternatively, run a local Python HTTP server:
```bash
# Navigate to project directory
cd e:\it_ticket

# Launch local server
python -m http.server 8000
```
Open [http://localhost:8000](http://localhost:8000) in your browser.

### Running the Python Data Pipeline
To regenerate data, run cleaning, and reproduce all analysis:
```bash
# Install dependencies
pip install -r requirements.txt

# 1. Regenerate raw synthetic datasets
python scripts/generate_data.py

# 2. Run data cleaning and validation pipeline
python scripts/data_cleaning.py

# 3. Compute KPIs, generate visualizations and insights
python scripts/analysis.py

# 4. Export updated data payload to web dashboard
python scripts/export_dashboard_data.py
```

### Deploying in Microsoft Power BI Desktop
1. Open Power BI Desktop.
2. Follow the step-by-step instructions in [powerbi/README_POWERBI.md](file:///e:/it_ticket/powerbi/README_POWERBI.md).
3. Import the clean CSVs from `data/cleaned/`.
4. Copy the DAX measures from [powerbi/dax_measures.md](file:///e:/it_ticket/powerbi/dax_measures.md).

---

## 12. Visual Gallery

The visualizations generated during analysis are stored in `visualizations/`:
- [01_monthly_ticket_trend_sla.png](file:///e:/it_ticket/visualizations/01_monthly_ticket_trend_sla.png) - Monthly Ticket Volume & SLA Performance
- [02_priority_and_status_distribution.png](file:///e:/it_ticket/visualizations/02_priority_and_status_distribution.png) - Severity & Lifecycle Distribution
- [03_department_volume_and_per_capita.png](file:///e:/it_ticket/visualizations/03_department_volume_and_per_capita.png) - Department Demand vs. Per-Capita Skew
- [04_category_volume_and_resolution_benchmark.png](file:///e:/it_ticket/visualizations/04_category_volume_and_resolution_benchmark.png) - MTTR vs. SLA Target
- [05_sla_breach_by_priority_and_department.png](file:///e:/it_ticket/visualizations/05_sla_breach_by_priority_and_department.png) - SLA Breach Risk Matrix
- [06_agent_workload_vs_compliance_matrix.png](file:///e:/it_ticket/visualizations/06_agent_workload_vs_compliance_matrix.png) - Agent Workload vs. Compliance
- [07_csat_drivers_sla_and_reopen_impact.png](file:///e:/it_ticket/visualizations/07_csat_drivers_sla_and_reopen_impact.png) - Customer Satisfaction Drivers
- [08_channel_intake_and_first_response.png](file:///e:/it_ticket/visualizations/08_channel_intake_and_first_response.png) - Intake Channel Dynamics
- [09_top_recurring_subcategories.png](file:///e:/it_ticket/visualizations/09_top_recurring_subcategories.png) - Top 10 Recurring Technical Issues

---

## 13. Future Roadmap

- **Predictive ML Incident Categorization:** Implement an NLP classification model (e.g., fine-tuned RoBERTa) to automatically route incoming issue descriptions to the appropriate support team.
- **Real-Time Streaming Telemetry:** Integrate Apache Kafka and Spark Streaming to process IT tickets in real-time from Jira Service Management and ServiceNow webhooks.
- **Anomaly Detection on Incident Spikes:** Build automated alert triggers using Holt-Winters exponential smoothing to detect infrastructure outages before tickets accumulate.

---

## 14. License & Author

- **Author:** Priyanshu Kumar
- **Role:** Aspiring Data Analyst | BI Developer | Data Enthusiast
- **License:** MIT License

This project is open-source and available for educational and personal use under the MIT License.
