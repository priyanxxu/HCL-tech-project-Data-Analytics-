"""
IT Help-Desk Ticket Analytics & Performance Intelligence
Script: generate_data.py
Description: Generates realistic synthetic enterprise IT help-desk data including:
- tickets.csv (12,500+ records with seasonal trends, business logic, and intentional raw anomalies)
- agents.csv (28 support agents across 6 technical tiers/teams)
- departments.csv (8 core organizational business units)
- sla_targets.csv (Defined response and resolution SLA matrix)
"""

import os
import random
import datetime
import numpy as np
import pandas as pd

# Set reproducible random seed
RANDOM_SEED = 42
random.seed(RANDOM_SEED)
np.random.seed(RANDOM_SEED)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DATA_DIR = os.path.join(BASE_DIR, "data", "raw")
REF_DATA_DIR = os.path.join(BASE_DIR, "data", "reference")

os.makedirs(RAW_DATA_DIR, exist_ok=True)
os.makedirs(REF_DATA_DIR, exist_ok=True)

# ---------------------------------------------------------
# 1. GENERATE REFERENCE DATASETS
# ---------------------------------------------------------

def generate_reference_data():
    # Departments
    departments_data = [
        {"department_id": "DEP-01", "department_name": "Engineering", "employee_count": 680, "location": "New York"},
        {"department_id": "DEP-02", "department_name": "Sales", "employee_count": 450, "location": "New York"},
        {"department_id": "DEP-03", "department_name": "Customer Support", "employee_count": 380, "location": "Austin"},
        {"department_id": "DEP-04", "department_name": "Marketing", "employee_count": 220, "location": "San Francisco"},
        {"department_id": "DEP-05", "department_name": "Finance", "employee_count": 190, "location": "London"},
        {"department_id": "DEP-06", "department_name": "Operations", "employee_count": 210, "location": "Singapore"},
        {"department_id": "DEP-07", "department_name": "Human Resources", "employee_count": 130, "location": "New York"},
        {"department_id": "DEP-08", "department_name": "Legal & Compliance", "employee_count": 75, "location": "London"}
    ]
    df_dept = pd.DataFrame(departments_data)
    df_dept.to_csv(os.path.join(REF_DATA_DIR, "departments.csv"), index=False)
    df_dept.to_csv(os.path.join(RAW_DATA_DIR, "departments.csv"), index=False)
    print(f"Generated departments.csv: {len(df_dept)} records")

    # SLA Targets
    sla_data = [
        {"priority": "Critical", "response_target_minutes": 15, "resolution_target_hours": 4},
        {"priority": "High", "response_target_minutes": 30, "resolution_target_hours": 8},
        {"priority": "Medium", "response_target_minutes": 60, "resolution_target_hours": 24},
        {"priority": "Low", "response_target_minutes": 120, "resolution_target_hours": 48}
    ]
    df_sla = pd.DataFrame(sla_data)
    df_sla.to_csv(os.path.join(REF_DATA_DIR, "sla_targets.csv"), index=False)
    df_sla.to_csv(os.path.join(RAW_DATA_DIR, "sla_targets.csv"), index=False)
    print(f"Generated sla_targets.csv: {len(df_sla)} records")

    # Agents
    agents_list = [
        # Tier 1 Support (8 agents)
        ("AGT-101", "Alex Chen", "Tier 1 Support", "Senior", "New York", "2021-03-15"),
        ("AGT-102", "Priya Sharma", "Tier 1 Support", "Mid-Level", "Austin", "2022-06-10"),
        ("AGT-103", "Liam O'Connor", "Tier 1 Support", "Junior", "London", "2024-01-08"),
        ("AGT-104", "Fatima Al-Mansoor", "Tier 1 Support", "Senior", "Singapore", "2021-08-20"),
        ("AGT-105", "Marcus Brody", "Tier 1 Support", "Junior", "Austin", "2023-11-01"),
        ("AGT-106", "Elena Rostova", "Tier 1 Support", "Mid-Level", "London", "2022-09-15"),
        ("AGT-107", "David Kim", "Tier 1 Support", "Lead", "New York", "2020-02-12"),
        ("AGT-108", "Zoe Washington", "Tier 1 Support", "Junior", "San Francisco", "2024-03-01"),

        # Desktop Support (5 agents)
        ("AGT-201", "Carlos Mendez", "Desktop Support", "Senior", "New York", "2020-07-18"),
        ("AGT-202", "Hannah Schmidt", "Desktop Support", "Mid-Level", "London", "2022-04-12"),
        ("AGT-203", "Rajesh Patel", "Desktop Support", "Lead", "Austin", "2019-11-05"),
        ("AGT-204", "Chloe Dubois", "Desktop Support", "Junior", "San Francisco", "2023-08-22"),
        ("AGT-205", "Benjamin Taylor", "Desktop Support", "Mid-Level", "Singapore", "2023-02-14"),

        # Network Ops (4 agents)
        ("AGT-301", "Vikram Malhotra", "Network Ops", "Lead", "New York", "2019-04-10"),
        ("AGT-302", "Aisha Abubakar", "Network Ops", "Senior", "London", "2021-10-04"),
        ("AGT-303", "Sean MacLeod", "Network Ops", "Mid-Level", "Austin", "2022-12-01"),
        ("AGT-304", "Kavita Rao", "Network Ops", "Junior", "Singapore", "2024-02-15"),

        # Security Ops (4 agents)
        ("AGT-401", "Nathaniel Drake", "Security Ops", "Lead", "New York", "2018-09-01"),
        ("AGT-402", "Grace Hopper-Lin", "Security Ops", "Senior", "San Francisco", "2021-05-18"),
        ("AGT-403", "Tariq Hassan", "Security Ops", "Mid-Level", "London", "2023-01-16"),
        ("AGT-404", "Siddharth Verma", "Security Ops", "Junior", "Austin", "2023-09-25"),

        # Infrastructure Support (4 agents)
        ("AGT-501", "Dmitri Volkov", "Infrastructure Support", "Senior", "London", "2020-08-30"),
        ("AGT-502", "Jessica Miller", "Infrastructure Support", "Lead", "New York", "2019-01-22"),
        ("AGT-503", "Arun Nair", "Infrastructure Support", "Mid-Level", "Austin", "2022-07-19"),
        ("AGT-504", "Mei-Ling Zhou", "Infrastructure Support", "Junior", "Singapore", "2024-04-05"),

        # App Support (3 agents)
        ("AGT-601", "Lucas Silva", "App Support", "Senior", "New York", "2021-02-14"),
        ("AGT-602", "Amina Begum", "App Support", "Mid-Level", "London", "2022-11-08"),
        ("AGT-603", "Oliver Bennett", "App Support", "Junior", "San Francisco", "2023-10-10")
    ]
    df_agents = pd.DataFrame(agents_list, columns=["agent_id", "agent_name", "team", "experience_level", "location", "joining_date"])
    df_agents.to_csv(os.path.join(REF_DATA_DIR, "agents.csv"), index=False)
    df_agents.to_csv(os.path.join(RAW_DATA_DIR, "agents.csv"), index=False)
    print(f"Generated agents.csv: {len(df_agents)} records")
    return df_dept, df_sla, df_agents

# ---------------------------------------------------------
# 2. GENERATE REALISTIC TICKETS DATASET
# ---------------------------------------------------------

CATEGORIES_MAP = {
    "Hardware": {
        "team": "Desktop Support",
        "subcategories": [
            ("Laptop Crashing / BSOD", "User laptop experiencing recurring blue screens on boot"),
            ("Monitor Replacement", "External display flickering and failing color calibration"),
            ("Keyboard / Docking Fault", "Thunderbolt dock drops USB peripherals and Ethernet"),
            ("Battery Replacement", "Laptop battery swelling and draining in under 45 minutes"),
            ("Printer / Scanner Failure", "Office floor printer spooler jammed and rejecting queue")
        ],
        "weight": 0.18
    },
    "Software": {
        "team": "App Support",
        "subcategories": [
            ("Office 365 License Glitch", "Office suite prompting for activation and read-only mode"),
            ("Developer Toolchain Failure", "Git / Docker desktop daemon failing post update"),
            ("CRM Access Bug", "Salesforce page rendering blank during customer calls"),
            ("ERP Financial Suite Error", "SAP GUI throwing connection timeout on report run"),
            ("CAD / Design Suite Crash", "Figma / AutoCAD crashing when rendering large assets")
        ],
        "weight": 0.22
    },
    "Network": {
        "team": "Network Ops",
        "subcategories": [
            ("VPN Tunnel Drops", "GlobalProtect client disconnecting intermittently during call"),
            ("Office Wi-Fi Latency", "802.11ax access point high packet loss on Floor 4"),
            ("DNS Resolution Failure", "Unable to resolve internal intranet hostnames"),
            ("Office LAN Port Inactive", "Physical Ethernet wall jack showing amber dead link"),
            ("Firewall Whitelist Block", "Production webhook endpoint blocked by perimeter policy")
        ],
        "weight": 0.20
    },
    "Access & Security": {
        "team": "Security Ops",
        "subcategories": [
            ("Password Reset", "User locked out after exceeding failed domain attempts"),
            ("MFA Token Desync", "Okta Verify push notifications not reaching mobile device"),
            ("Role Permission Elevation", "Need read/write access to production S3 telemetry bucket"),
            ("SSO Identity Error", "SAML token expiration during Azure Active Directory sign-on"),
            ("Suspicious Phishing Report", "Received invoice email with anomalous zip attachment")
        ],
        "weight": 0.23
    },
    "Cloud Infrastructure": {
        "team": "Infrastructure Support",
        "subcategories": [
            ("AWS EC2 Provisioning Error", "Instance failed state change during autoscaling group trigger"),
            ("Kubernetes Pod OOMKilled", "Microservice pod evicted due to memory limit reached"),
            ("CI/CD Pipeline Failure", "GitHub Actions runner timed out on integration test suite"),
            ("Database Read Replica Lag", "PostgreSQL read replica replication lag exceeded 15m"),
            ("Cloud Storage Quota Reached", "Production log ingestion bucket hitting soft threshold")
        ],
        "weight": 0.10
    },
    "Email & Communication": {
        "team": "Tier 1 Support",
        "subcategories": [
            ("Outlook Mailbox Sync", "Exchange mailbox not receiving emails older than 3 days"),
            ("Teams Audio/Video Freeze", "Audio echo and screen share freezing during team sprint sync"),
            ("Shared Mailbox Access", "New hire needs delegate access to support@ shared inbox"),
            ("Calendar Invite Glitch", "Meeting invitations bounce back with undeliverable error")
        ],
        "weight": 0.07
    }
}

PRIORITY_WEIGHTS = {
    "Critical": 0.10,
    "High": 0.25,
    "Medium": 0.45,
    "Low": 0.20
}

CHANNELS = ["Portal", "Email", "Chat", "Phone", "Walk-in"]
CHANNEL_WEIGHTS = [0.46, 0.24, 0.18, 0.09, 0.03]

DEPT_WEIGHTS = {
    "Engineering": 0.32,
    "Sales": 0.21,
    "Customer Support": 0.15,
    "Marketing": 0.10,
    "Finance": 0.09,
    "Operations": 0.06,
    "Human Resources": 0.05,
    "Legal & Compliance": 0.02
}

def generate_ticket_records(num_records=12500):
    _, _, df_agents = generate_reference_data()

    team_agents = {}
    for team, group in df_agents.groupby("team"):
        team_agents[team] = group.to_dict("records")
    
    # Tier 1 also handles overflow
    tier1_agents = team_agents["Tier 1 Support"]

    start_date = datetime.date(2025, 12, 1)
    end_date = datetime.date(2026, 11, 25)
    total_days = (end_date - start_date).days

    records = []

    # Target SLA mapping
    sla_map = {
        "Critical": (15, 4.0),
        "High": (30, 8.0),
        "Medium": (60, 24.0),
        "Low": (120, 48.0)
    }

    # Department location pool
    dept_locations = {
        "Engineering": ["New York", "San Francisco", "Austin"],
        "Sales": ["New York", "London", "Austin"],
        "Customer Support": ["Austin", "Singapore"],
        "Marketing": ["San Francisco", "New York"],
        "Finance": ["London", "New York"],
        "Operations": ["Singapore", "London"],
        "Human Resources": ["New York", "London"],
        "Legal & Compliance": ["London", "New York"]
    }

    categories = list(CATEGORIES_MAP.keys())
    cat_weights = [CATEGORIES_MAP[c]["weight"] for c in categories]

    departments = list(DEPT_WEIGHTS.keys())
    dept_probs = [DEPT_WEIGHTS[d] for d in departments]

    priorities = list(PRIORITY_WEIGHTS.keys())
    pri_probs = [PRIORITY_WEIGHTS[p] for p in priorities]

    for i in range(1, num_records + 1):
        t_id = f"TKT-{10000 + i}"

        # 1. Date and Time generation with seasonal and day-of-week realism
        day_offset = random.randint(0, total_days)
        ticket_date = start_date + datetime.timedelta(days=day_offset)
        weekday = ticket_date.weekday() # 0 = Monday, 6 = Sunday

        # Weekend volume dampener (80% drop on weekends)
        if weekday in (5, 6) and random.random() < 0.75:
            # Shift to Monday or Friday
            ticket_date = ticket_date - datetime.timedelta(days=(weekday - 4))
            weekday = ticket_date.weekday()

        # Business hours skew (08:00 to 18:00)
        if random.random() < 0.85:
            hour = int(np.clip(np.random.normal(11.5, 2.5), 8, 18))
        else:
            hour = random.choice([7, 19, 20, 21, 22, 23, 0, 1])
        minute = random.randint(0, 59)
        second = random.randint(0, 59)
        created_time = datetime.time(hour, minute, second)
        created_dt = datetime.datetime.combine(ticket_date, created_time)

        # 2. Department & Location
        dept = np.random.choice(departments, p=dept_probs)
        loc = random.choice(dept_locations[dept])

        # 3. Category & Subcategory
        # Department specific affinities
        if dept == "Engineering" and random.random() < 0.35:
            cat = random.choice(["Cloud Infrastructure", "Software"])
        elif dept in ("Sales", "Customer Support") and random.random() < 0.30:
            cat = random.choice(["Access & Security", "Network"])
        elif dept == "Finance" and random.random() < 0.25:
            cat = "Software"
        else:
            cat = np.random.choice(categories, p=cat_weights)

        subcat_meta = random.choice(CATEGORIES_MAP[cat]["subcategories"])
        subcategory = subcat_meta[0]
        desc = subcat_meta[1]

        # 4. Priority
        # Access & Security phishing or Cloud Infra outages more often Critical/High
        if cat in ("Cloud Infrastructure", "Network") and random.random() < 0.35:
            priority = np.random.choice(["Critical", "High", "Medium"], p=[0.25, 0.45, 0.30])
        elif cat == "Hardware" and random.random() < 0.50:
            priority = np.random.choice(["Medium", "Low"], p=[0.60, 0.40])
        else:
            priority = np.random.choice(priorities, p=pri_probs)

        resp_target_min, res_target_hr = sla_map[priority]

        # 5. Channel
        channel = np.random.choice(CHANNELS, p=CHANNEL_WEIGHTS)

        # 6. Team & Agent Assignment
        primary_team = CATEGORIES_MAP[cat]["team"]
        # In 10% cases Tier 1 takes initial triage
        if random.random() < 0.12 and primary_team != "Tier 1 Support":
            assigned_team = "Tier 1 Support"
            agent_dict = random.choice(tier1_agents)
        else:
            assigned_team = primary_team
            agent_dict = random.choice(team_agents[assigned_team])

        assigned_agent = agent_dict["agent_name"]
        exp_level = agent_dict["experience_level"]

        # Experience multiplier: Seniors resolve faster
        exp_multiplier = {
            "Lead": 0.70,
            "Senior": 0.82,
            "Mid-Level": 1.00,
            "Junior": 1.35
        }[exp_level]

        # Priority resolution expectations
        base_res_time = {
            "Critical": 2.8,
            "High": 5.8,
            "Medium": 16.5,
            "Low": 32.0
        }[priority]

        # 7. Status determination based on age
        age_hours = (datetime.datetime(2026, 11, 26, 12, 0, 0) - created_dt).total_seconds() / 3600.0

        if age_hours < 24:
            # Very recent
            status = np.random.choice(["Open", "In Progress"], p=[0.55, 0.45])
        elif age_hours < 72:
            status = np.random.choice(["Open", "In Progress", "Resolved", "Reopened"], p=[0.20, 0.45, 0.28, 0.07])
        elif age_hours < 168: # within 7 days
            status = np.random.choice(["Open", "In Progress", "Resolved", "Closed", "Reopened"], p=[0.05, 0.15, 0.45, 0.30, 0.05])
        else:
            # Older tickets: almost all closed or resolved, small unresolved backlog
            if random.random() < 0.015:
                status = "Open"  # Stuck backlog
            elif random.random() < 0.02:
                status = "In Progress"
            elif random.random() < 0.01:
                status = "Reopened"
            else:
                status = np.random.choice(["Closed", "Resolved"], p=[0.75, 0.25])

        # 8. First Response Time
        # Critical response is quicker; Chat/Phone faster than Email/Portal
        chan_mult = {"Phone": 0.4, "Chat": 0.5, "Walk-in": 0.3, "Portal": 1.0, "Email": 1.4}[channel]
        f_resp = max(2, int(np.random.gamma(shape=2.5, scale=resp_target_min / 3.0) * chan_mult))

        # 9. Resolution Time & Dates
        reopened_count = 0
        if status == "Reopened":
            reopened_count = random.choice([1, 2, 3])
        elif status in ("Resolved", "Closed"):
            if random.random() < 0.07:
                reopened_count = 1
            elif random.random() < 0.015:
                reopened_count = 2

        if status in ("Open", "In Progress"):
            resolution_time_hours = np.nan
            resolved_date = ""
            closed_date = ""
            csat = np.nan
            
            # SLA status for open tickets: is it currently exceeding SLA target?
            if age_hours > res_target_hr:
                sla_status = "Breached"
            else:
                sla_status = "In SLA"
        else:
            # Resolved or Closed
            # Actual resolution time distribution: log-normal around target with realistic breach rate ~16-20%
            # Team / workload factor
            is_breached = random.random() < (0.24 if priority in ("Critical", "High") else 0.14)
            if is_breached:
                res_time = res_target_hr * random.uniform(1.15, 2.8) * exp_multiplier
                sla_status = "Breached"
            else:
                res_time = res_target_hr * random.uniform(0.15, 0.92) * exp_multiplier
                sla_status = "Met"

            # Add penalty if reopened
            res_time += reopened_count * random.uniform(4.0, 12.0)
            resolution_time_hours = round(max(0.2, res_time), 2)

            resolved_dt = created_dt + datetime.timedelta(hours=resolution_time_hours)
            # Ensure resolved date is not in future
            if resolved_dt > datetime.datetime(2026, 11, 26, 11, 30):
                resolved_dt = datetime.datetime(2026, 11, 26, 11, 30)
                resolution_time_hours = round((resolved_dt - created_dt).total_seconds() / 3600.0, 2)
                sla_status = "Breached" if resolution_time_hours > res_target_hr else "Met"

            resolved_date = resolved_dt.strftime("%Y-%m-%d")

            if status == "Closed":
                # Closed after user confirms or auto-closes 24-48h later
                closed_dt = resolved_dt + datetime.timedelta(hours=random.uniform(12, 48))
                if closed_dt > datetime.datetime(2026, 11, 26, 11, 59):
                    closed_dt = datetime.datetime(2026, 11, 26, 11, 59)
                closed_date = closed_dt.strftime("%Y-%m-%d")
            else:
                closed_date = ""

            # CSAT calculation (Scale 1 to 5)
            # Met SLA, 0 reopened -> typically 4 or 5
            # Breached SLA, reopened -> lower (1, 2, 3)
            if random.random() < 0.15: # 15% non-response rate for CSAT surveys
                csat = np.nan
            else:
                if sla_status == "Met" and reopened_count == 0:
                    csat = np.random.choice([5, 4, 3, 2, 1], p=[0.60, 0.28, 0.08, 0.03, 0.01])
                elif sla_status == "Met" and reopened_count > 0:
                    csat = np.random.choice([5, 4, 3, 2, 1], p=[0.20, 0.40, 0.25, 0.10, 0.05])
                elif sla_status == "Breached" and reopened_count == 0:
                    csat = np.random.choice([5, 4, 3, 2, 1], p=[0.08, 0.22, 0.35, 0.25, 0.10])
                else: # Breached and reopened
                    csat = np.random.choice([5, 4, 3, 2, 1], p=[0.02, 0.08, 0.25, 0.40, 0.25])

        # 10. Escalation Flag
        # Higher for Breached, Critical, or Reopened
        esc_prob = 0.04
        if sla_status == "Breached": esc_prob += 0.25
        if priority == "Critical": esc_prob += 0.20
        if reopened_count > 0: esc_prob += 0.30
        escalation_flag = "Yes" if random.random() < min(0.85, esc_prob) else "No"

        records.append({
            "ticket_id": t_id,
            "created_date": ticket_date.strftime("%Y-%m-%d"),
            "created_time": created_time.strftime("%H:%M:%S"),
            "resolved_date": resolved_date,
            "closed_date": closed_date,
            "department": dept,
            "location": loc,
            "priority": priority,
            "category": cat,
            "subcategory": subcategory,
            "issue_description": desc,
            "status": status,
            "assigned_team": assigned_team,
            "assigned_agent": assigned_agent,
            "first_response_time_minutes": f_resp,
            "resolution_time_hours": resolution_time_hours,
            "sla_target_hours": res_target_hr,
            "sla_status": sla_status,
            "customer_satisfaction": csat,
            "reopened_count": reopened_count,
            "escalation_flag": escalation_flag,
            "channel": channel
        })

    df_raw = pd.DataFrame(records)

    # ---------------------------------------------------------
    # 3. INJECT CONTROLLED NOISE FOR REALISTIC DATA CLEANING
    # ---------------------------------------------------------
    print("Injecting controlled real-world anomalies into raw dataset...")
    
    # 3.1 Duplicate records (~120 duplicates)
    dup_indices = random.sample(range(len(df_raw)), 120)
    dup_rows = df_raw.iloc[dup_indices].copy()
    df_raw = pd.concat([df_raw, dup_rows], ignore_index=True)

    # 3.2 Inconsistent casing and whitespace in Priority
    noise_idx_pri = random.sample(range(len(df_raw)), 200)
    for idx in noise_idx_pri:
        val = df_raw.at[idx, "priority"]
        choices = [val.lower(), val.upper(), f" {val} ", f"{val}  "]
        df_raw.at[idx, "priority"] = random.choice(choices)

    # 3.3 Inconsistent casing and whitespace in Category
    noise_idx_cat = random.sample(range(len(df_raw)), 200)
    for idx in noise_idx_cat:
        val = df_raw.at[idx, "category"]
        choices = [val.lower(), val.upper(), f"  {val}", f"{val} "]
        df_raw.at[idx, "category"] = random.choice(choices)

    # 3.4 Missing assigned_agent for early unassigned tickets (triage queue)
    unassigned_idx = random.sample(range(len(df_raw)), 85)
    for idx in unassigned_idx:
        df_raw.at[idx, "assigned_agent"] = None

    # 3.5 Outliers / data entry mistakes in resolution_time_hours (e.g. -5, 9999.0)
    err_idx = random.sample(range(len(df_raw)), 15)
    for idx in err_idx:
        if df_raw.at[idx, "status"] in ("Resolved", "Closed"):
            df_raw.at[idx, "resolution_time_hours"] = random.choice([-2.5, 9999.0, -10.0])

    # Save raw tickets
    raw_tickets_path = os.path.join(RAW_DATA_DIR, "tickets.csv")
    df_raw.to_csv(raw_tickets_path, index=False)
    print(f"Generated raw tickets.csv: {len(df_raw)} records at {raw_tickets_path}")
    return df_raw

if __name__ == "__main__":
    generate_ticket_records()
