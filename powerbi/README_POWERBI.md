# Power BI Desktop Implementation & Star Schema Deployment Guide

This guide provides end-to-end instructions for deploying the **IT Help-Desk Ticket Analytics & Performance Intelligence** dashboard in Microsoft Power BI Desktop.

---

## 1. Data Ingestion & Power Query ETL

1. Open **Power BI Desktop**.
2. Click **Get Data** > **Text/CSV**.
3. Ingest the 4 cleansed CSV files located in `data/cleaned/` (or `cleaned_data/`):
   - `tickets.csv` -> Rename query to **FactTickets**
   - `agents.csv` -> Rename query to **DimAgent**
   - `departments.csv` -> Rename query to **DimDepartment**
   - `sla_targets.csv` -> Rename query to **DimPriority**
4. In **Power Query Editor**:
   - Verify `created_date`, `resolved_date`, `closed_date` are typed as `Date`.
   - Verify `resolution_time_hours`, `first_response_time_minutes`, `customer_satisfaction`, `reopened_count` are typed as `Decimal Number` or `Whole Number`.
   - Click **Close & Apply**.

---

## 2. Dimensional Modeling & Star Schema Setup

Navigate to the **Model View** tab in Power BI Desktop:

1. **Create the Date Dimension Table**:
   Go to **Modeling** > **New Table** and paste the following DAX:
   ```dax
   DimDate = 
   VAR MinDate = MIN(FactTickets[created_date])
   VAR MaxDate = MAX(FactTickets[created_date])
   RETURN
   ADDCOLUMNS (
       CALENDAR ( MinDate, MaxDate ),
       "Year", YEAR ( [Date] ),
       "Month Number", MONTH ( [Date] ),
       "Month Name", FORMAT ( [Date], "MMMM" ),
       "Month-Year", FORMAT ( [Date], "MMM yyyy" ),
       "Month-Year Sort", YEAR ( [Date] ) * 100 + MONTH ( [Date] ),
       "Quarter", "Q" & FORMAT ( [Date], "Q" ),
       "Day of Week", WEEKDAY ( [Date], 2 ),
       "Day Name", FORMAT ( [Date], "dddd" ),
       "Is Weekend", IF ( WEEKDAY ( [Date], 2 ) IN { 6, 7 }, "Weekend", "Weekday" )
   )
   ```
   Sort `Month-Year` by `Month-Year Sort`.

2. **Establish Relationships**:
   - `DimDate[Date]` 1 -> * `FactTickets[created_date]` (Active, Single direction)
   - `DimDate[Date]` 1 -> * `FactTickets[resolved_date]` (Inactive, Single direction)
   - `DimDepartment[department_name]` 1 -> * `FactTickets[department]` (Active, Single)
   - `DimAgent[agent_name]` 1 -> * `FactTickets[assigned_agent]` (Active, Single)
   - `DimPriority[priority]` 1 -> * `FactTickets[priority]` (Active, Single)

---

## 3. Implement DAX Measures

All 30 production-grade DAX measures are documented with formulas in [dax_measures.md](file:///e:/it_ticket/powerbi/dax_measures.md).

Create a new blank table named `_Measures` to house all KPI calculations:
- `Total Tickets = COUNTROWS(FactTickets)`
- `Open Tickets = CALCULATE([Total Tickets], FactTickets[status] IN {"Open", "In Progress", "Reopened"})`
- `SLA Breaches = CALCULATE([Total Tickets], FactTickets[sla_status] = "Breached")`
- `SLA Compliance % = DIVIDE(CALCULATE([Total Tickets], FactTickets[sla_status] = "Met"), CALCULATE([Total Tickets], FactTickets[sla_status] IN {"Met", "Breached"}), 0)`
- `Average Resolution Time (hrs) = CALCULATE(AVERAGE(FactTickets[resolution_time_hours]), FactTickets[status] IN {"Resolved", "Closed"})`
- `Average CSAT = AVERAGE(FactTickets[customer_satisfaction])`

---

## 4. Visual Design & 5 Report Pages Layout

### Color Palette Theme Configuration
Go to **View** > **Themes** > **Customize Current Theme**:
- Primary / Accent 1: `#14213D` (Dark Navy)
- Accent 2: `#2563EB` (Enterprise Blue)
- Accent 3: `#14B8A6` (Teal)
- Bad / Breach: `#EF4444` (Coral Red)
- Good / SLA Met: `#10B981` (Emerald Green)
- Background: `#F8FAFC` (Light Slate)

### Page Structure
1. **Page 1: Executive Overview**
   - KPI Cards: Total Tickets, Open Backlog, MTTR, SLA Compliance %, SLA Breaches, Average CSAT.
   - Clustered Column & Line: Monthly Ticket Volume & SLA Compliance Rate.
   - Donut Chart: Tickets by Priority.
   - Stacked Bar: Tickets by Status.
   - Bar Chart: Tickets by Department.

2. **Page 2: SLA Performance**
   - KPI Cards: SLA Compliance %, Critical SLA %, High SLA %, Avg FRT.
   - Bar Chart: SLA Breaches by Priority.
   - Horizontal Bar Chart: SLA Breaches by Department.
   - Line Chart: SLA Breaches Over Time.
   - Clustered Bar: Actual MTTR vs. SLA Target by Category.

3. **Page 3: Ticket Analysis**
   - Bar Chart: Volume by Primary Category.
   - Bar Chart: Top 10 Subcategories.
   - Donut Chart: Channel Distribution (Portal, Email, Chat, Phone, Walk-in).
   - Column Chart: Office Location Volume.

4. **Page 4: Agent Performance**
   - KPI Cards: Active Agents, Avg Workload, Top Performer, FCR %.
   - Bar Chart: Tickets Handled per Agent.
   - Clustered Bar: Agent SLA Compliance % (with 85% benchmark constant line).
   - Matrix Table: Agent Name, Team, Exp Level, Handled, Met, Breached, SLA %, MTTR, Reopened, CSAT.

5. **Page 5: Customer Experience**
   - KPI Cards: Enterprise CSAT, Survey Response Rate %, Reopen Rate %, Escalation Rate %.
   - Bar Chart: CSAT by Department.
   - Bar Chart: CSAT by Priority.
   - Line Chart: CSAT Deterioration by Reopened Count (0, 1, 2, 3+).
   - Bar Chart: Escalation Rate by Category.

### Slicers Sync
Add a synchronized slicer pane across all 5 pages:
- Date Range (`DimDate[Date]` between slider)
- Department (`DimDepartment[department_name]`)
- Priority (`DimPriority[priority]`)
- Category (`FactTickets[category]`)
- Status (`FactTickets[status]`)
