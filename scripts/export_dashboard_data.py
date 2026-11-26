"""
IT Help-Desk Ticket Analytics & Performance Intelligence
Script: export_dashboard_data.py
Description: Converts cleaned CSV datasets into optimized JSON and JS data structures
for the web-based analytics dashboard, enabling instant offline operation.
"""

import os
import json
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLEANED_DIR = os.path.join(BASE_DIR, "data", "cleaned")
WEB_DIR = os.path.join(BASE_DIR, "web_dashboard")
os.makedirs(WEB_DIR, exist_ok=True)

def export_data():
    tickets_path = os.path.join(CLEANED_DIR, "tickets.csv")
    agents_path = os.path.join(CLEANED_DIR, "agents.csv")
    dept_path = os.path.join(CLEANED_DIR, "departments.csv")
    sla_path = os.path.join(CLEANED_DIR, "sla_targets.csv")

    df_tickets = pd.read_csv(tickets_path)
    df_agents = pd.read_csv(agents_path)
    df_dept = pd.read_csv(dept_path)
    df_sla = pd.read_csv(sla_path)

    # Format nan values to empty string or null
    df_tickets_dict = df_tickets.replace({float('nan'): None}).to_dict(orient="records")
    df_agents_dict = df_agents.replace({float('nan'): None}).to_dict(orient="records")
    df_dept_dict = df_dept.replace({float('nan'): None}).to_dict(orient="records")
    df_sla_dict = df_sla.replace({float('nan'): None}).to_dict(orient="records")

    payload = {
        "tickets": df_tickets_dict,
        "agents": df_agents_dict,
        "departments": df_dept_dict,
        "sla_targets": df_sla_dict,
        "meta": {
            "record_count": len(df_tickets),
            "generated_date": "2026-11-26",
            "version": "1.0.0"
        }
    }

    # Save as JSON
    json_path = os.path.join(WEB_DIR, "data.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(payload, f)
    
    # Save as JS variable for file:// protocol direct execution without CORS blockers
    js_path = os.path.join(WEB_DIR, "data.js")
    with open(js_path, "w", encoding="utf-8") as f:
        f.write("window.HELP_DESK_DATA = ")
        json.dump(payload, f)
        f.write(";")

    print(f"Exported dashboard data to {json_path} and {js_path}")

if __name__ == "__main__":
    export_data()
