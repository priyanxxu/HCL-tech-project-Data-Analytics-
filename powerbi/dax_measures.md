# Power BI Data Model, Star Schema & DAX Measures Reference Guide

## 1. Enterprise Star Schema Architecture

The reporting model is structured as a pure dimensional Star Schema to ensure sub-second analytical query performance, deterministic filter propagation, and optimal VertiPaq engine compression.

```
       +--------------------+          +--------------------+
       |      DimDate       |          |     DimPriority    |
       +--------------------+          +--------------------+
       | Date (PK)          |          | Priority (PK)      |
       | Year, Month, Qtr   |          | ResponseTargetMin  |
       | DayName, IsWeekend |          | ResolutionTargetHr |
       +--------------------+          +--------------------+
                 | 1                             | 1
                 |                               |
                 | *                             | *
       +----------------------------------------------------+
       |                    FactTickets                     |
       +----------------------------------------------------+
       | ticket_id (PK)                                     |
       | created_date (FK -> DimDate)                       |
       | resolved_date, closed_date                         |
       | department (FK -> DimDepartment)                   |
       | assigned_agent (FK -> DimAgent)                    |
       | priority (FK -> DimPriority)                       |
       | category (FK -> DimCategory)                       |
       | first_response_time_minutes, resolution_time_hours |
       | sla_status, customer_satisfaction, reopened_count  |
       +----------------------------------------------------+
                 | *                             | *
                 |                               |
                 | 1                             | 1
       +--------------------+          +--------------------+
       |   DimDepartment    |          |      DimAgent      |
       +--------------------+          +--------------------+
       | department_id (PK) |          | agent_id (PK)      |
       | department_name    |          | agent_name         |
       | employee_count     |          | team, experience   |
       | location           |          | location, joining  |
       +--------------------+          +--------------------+
```

### Table Relationships & Cardinality Settings
| From (Dimension) | To (Fact) | Cardinality | Cross Filter Direction | Security / Filter Behavior |
|---|---|---|---|---|
| `DimDate[Date]` | `FactTickets[created_date]` | 1 to Many (1:*) | Single (`DimDate` filters `FactTickets`) | Active relationship |
| `DimDate[Date]` | `FactTickets[resolved_date]` | 1 to Many (1:*) | Single | Inactive (invoked via `USERELATIONSHIP`) |
| `DimDepartment[department_name]` | `FactTickets[department]` | 1 to Many (1:*) | Single | Active |
| `DimAgent[agent_name]` | `FactTickets[assigned_agent]` | 1 to Many (1:*) | Single | Active |
| `DimPriority[priority]` | `FactTickets[priority]` | 1 to Many (1:*) | Single | Active |
| `DimCategory[category]` | `FactTickets[category]` | 1 to Many (1:*) | Single | Active |

---

## 2. Calculated Dimension Tables (DAX)

### 2.1 Calendar / Date Dimension (`DimDate`)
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
    "Quarter-Year", "Q" & FORMAT ( [Date], "Q" ) & " " & YEAR ( [Date] ),
    "Week Number", WEEKNUM ( [Date], 2 ),
    "Day of Week", WEEKDAY ( [Date], 2 ),
    "Day Name", FORMAT ( [Date], "dddd" ),
    "Is Weekend", IF ( WEEKDAY ( [Date], 2 ) IN { 6, 7 }, "Weekend", "Weekday" )
)
```

### 2.2 Category Dimension (`DimCategory`)
```dax
DimCategory = 
DISTINCT (
    SELECTCOLUMNS (
        FactTickets,
        "Category", FactTickets[category]
    )
)
```

---

## 3. Core KPI DAX Measures

### 3.1 Ticket Volume & Backlog
```dax
// 1. Total Tickets Ingested
Total Tickets = COUNTROWS ( FactTickets )

// 2. Open Tickets (In triage or active investigation)
Open Tickets = 
CALCULATE (
    [Total Tickets],
    FactTickets[status] IN { "Open", "In Progress", "Reopened" }
)

// 3. Resolved Tickets
Resolved Tickets = 
CALCULATE (
    [Total Tickets],
    FactTickets[status] IN { "Resolved", "Closed" }
)

// 4. Closed Tickets
Closed Tickets = 
CALCULATE (
    [Total Tickets],
    FactTickets[status] = "Closed"
)

// 5. Ticket Backlog
Ticket Backlog = [Open Tickets]

// 6. Resolution Rate %
Resolution Rate % = 
DIVIDE (
    [Resolved Tickets],
    [Total Tickets],
    0
)
```

### 3.2 SLA Compliance & Breaches
```dax
// 7. SLA Breached Tickets
SLA Breaches = 
CALCULATE (
    [Total Tickets],
    FactTickets[sla_status] = "Breached"
)

// 8. SLA Met Tickets
SLA Met = 
CALCULATE (
    [Total Tickets],
    FactTickets[sla_status] = "Met"
)

// 9. Total Evaluated SLA Tickets
Total Evaluated SLA Tickets = 
CALCULATE (
    [Total Tickets],
    FactTickets[sla_status] IN { "Met", "Breached" }
)

// 10. SLA Compliance Rate %
SLA Compliance % = 
DIVIDE (
    [SLA Met],
    [Total Evaluated SLA Tickets],
    0
)

// 11. SLA Breach Rate %
SLA Breach % = 
DIVIDE (
    [SLA Breaches],
    [Total Evaluated SLA Tickets],
    0
)

// 12. Critical Priority SLA Compliance %
Critical SLA Compliance % = 
CALCULATE (
    [SLA Compliance %],
    FactTickets[priority] = "Critical"
)

// 13. High Priority SLA Compliance %
High SLA Compliance % = 
CALCULATE (
    [SLA Compliance %],
    FactTickets[priority] = "High"
)
```

### 3.3 Operational Velocity & Resolution Speed
```dax
// 14. Average Resolution Time (Hours)
Average Resolution Time (hrs) = 
CALCULATE (
    AVERAGE ( FactTickets[resolution_time_hours] ),
    FactTickets[status] IN { "Resolved", "Closed" }
)

// 15. Median Resolution Time (Hours)
Median Resolution Time (hrs) = 
CALCULATE (
    MEDIAN ( FactTickets[resolution_time_hours] ),
    FactTickets[status] IN { "Resolved", "Closed" }
)

// 16. Average First Response Time (Minutes)
Average First Response Time (min) = 
AVERAGE ( FactTickets[first_response_time_minutes] )

// 17. First Contact Resolution (FCR) Rate %
// Tickets resolved with 0 reopens, no escalation, and within 4 hours
First Contact Resolution % = 
VAR FCRTickets = 
    CALCULATE (
        [Total Tickets],
        FactTickets[status] IN { "Resolved", "Closed" },
        FactTickets[reopened_count] = 0,
        FactTickets[escalation_flag] = "No",
        FactTickets[resolution_time_hours] <= 4.0
    )
RETURN
DIVIDE ( FCRTickets, [Resolved Tickets], 0 )
```

### 3.4 Quality, Reopening & Customer Satisfaction (CSAT)
```dax
// 18. Customer Satisfaction (CSAT) Average
Average CSAT = 
AVERAGE ( FactTickets[customer_satisfaction] )

// 19. CSAT Survey Response Rate %
CSAT Survey Response Rate % = 
VAR SurveyedCount = 
    CALCULATE (
        COUNT ( FactTickets[customer_satisfaction] ),
        FactTickets[status] IN { "Resolved", "Closed" }
    )
RETURN
DIVIDE ( SurveyedCount, [Resolved Tickets], 0 )

// 20. Reopened Tickets
Reopened Tickets = 
CALCULATE (
    [Total Tickets],
    FactTickets[reopened_count] > 0
)

// 21. Ticket Reopening Rate %
Ticket Reopening Rate % = 
DIVIDE (
    [Reopened Tickets],
    [Total Tickets],
    0
)

// 22. Escalated Tickets
Escalated Tickets = 
CALCULATE (
    [Total Tickets],
    FactTickets[escalation_flag] = "Yes"
)

// 23. Escalation Rate %
Escalation Rate % = 
DIVIDE (
    [Escalated Tickets],
    [Total Tickets],
    0
)
```

### 3.5 Agent Productivity & Staffing
```dax
// 24. Active Assigned Agents Count
Active Agents Count = 
CALCULATE (
    DISTINCTCOUNT ( FactTickets[assigned_agent] ),
    FactTickets[assigned_agent] <> "Unassigned Triage Queue"
)

// 25. Average Tickets Handled per Agent
Avg Tickets Per Agent = 
VAR AssignedTickets = 
    CALCULATE (
        [Total Tickets],
        FactTickets[assigned_agent] <> "Unassigned Triage Queue"
    )
RETURN
DIVIDE ( AssignedTickets, [Active Agents Count], 0 )
```

---

## 4. Time Intelligence & Period-over-Period DAX

```dax
// 26. Previous Month Tickets
Tickets Previous Month = 
CALCULATE (
    [Total Tickets],
    DATEADD ( DimDate[Date], -1, MONTH )
)

// 27. Month-over-Month (MoM) Ticket Volume Change
Tickets MoM Growth = 
IF (
    ISBLANK ( [Tickets Previous Month] ),
    BLANK (),
    [Total Tickets] - [Tickets Previous Month]
)

// 28. MoM Ticket Growth %
Tickets MoM Growth % = 
DIVIDE (
    [Tickets MoM Growth],
    [Tickets Previous Month],
    0
)

// 29. Previous Month SLA Compliance %
SLA Compliance Previous Month = 
CALCULATE (
    [SLA Compliance %],
    DATEADD ( DimDate[Date], -1, MONTH )
)

// 30. MoM SLA Compliance Delta
SLA Compliance MoM Delta % = 
IF (
    ISBLANK ( [SLA Compliance Previous Month] ),
    BLANK (),
    [SLA Compliance %] - [SLA Compliance Previous Month]
)
```

---

## 5. Visual Formatting & Dynamic Color Rules (Hex Palette)

Use DAX expressions in Power BI **Conditional Formatting > Field Value** to enforce standardized visual color governance:

```dax
// Dynamic SLA Compliance Color Formatting
Color SLA Compliance = 
SWITCH (
    TRUE (),
    [SLA Compliance %] >= 0.85, "#10B981", // Emerald Green
    [SLA Compliance %] >= 0.75, "#F59E0B", // Warning Amber
    "#EF4444"                              // Breach Red
)

// Dynamic Priority Color Formatting
Color Priority = 
SWITCH (
    SELECTEDVALUE ( FactTickets[priority] ),
    "Critical", "#EF4444",
    "High", "#F59E0B",
    "Medium", "#2563EB",
    "Low", "#14B8A6",
    "#64748B"
)
```
