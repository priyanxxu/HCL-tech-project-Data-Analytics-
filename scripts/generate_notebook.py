"""
IT Help-Desk Ticket Analytics & Performance Intelligence
Script: generate_notebook.py
Description: Generates a complete, reproducible Jupyter Notebook (.ipynb)
for exploratory data analysis, data profiling, KPI computation, and visualization.
"""

import os
import json

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NB_DIR = os.path.join(BASE_DIR, "notebooks")
os.makedirs(NB_DIR, exist_ok=True)

notebook_content = {
 "cells": [
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "# IT Help-Desk Ticket Analytics & Performance Intelligence\n",
    "## Comprehensive Exploratory Data Analysis & Diagnostic Modeling\n",
    "\n",
    "**Author:** Senior Data Analyst & BI Developer  \n",
    "**Dataset:** Enterprise IT Help-Desk Operations (12,500 tickets over 12 months)  \n",
    "**Objective:** End-to-end diagnostic analytics on ticket volume, operational velocity (MTTR), SLA compliance, agent productivity, and customer satisfaction (CSAT)."
   ]
  },
  {
   "cell_type": "code",
   "execution_count": 1,
   "metadata": {},
   "outputs": [],
   "source": [
    "import os\n",
    "import pandas as pd\n",
    "import numpy as np\n",
    "import matplotlib.pyplot as plt\n",
    "import seaborn as sns\n",
    "import warnings\n",
    "warnings.filterwarnings('ignore')\n",
    "\n",
    "# Visual Styling Configuration\n",
    "plt.style.use('seaborn-v0_8-whitegrid' if 'seaborn-v0_8-whitegrid' in plt.style.available else 'default')\n",
    "plt.rcParams['font.sans-serif'] = 'Segoe UI, Arial, sans-serif'\n",
    "plt.rcParams['figure.autolayout'] = True\n",
    "\n",
    "# Enterprise Color Palette\n",
    "NAVY = '#14213D'\n",
    "BLUE = '#2563EB'\n",
    "TEAL = '#14B8A6'\n",
    "CORAL = '#EF4444'\n",
    "AMBER = '#F59E0B'\n",
    "GREEN = '#10B981'\n",
    "SLATE = '#64748B'"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "### 1. Ingest Cleansed Datasets\n",
    "Load cleansed tickets, departmental headcounts, agent roster, and SLA target configurations."
   ]
  },
  {
   "cell_type": "code",
   "execution_count": 2,
   "metadata": {},
   "outputs": [],
   "source": [
    "df_tickets = pd.read_csv('../data/cleaned/tickets.csv')\n",
    "df_agents = pd.read_csv('../data/cleaned/agents.csv')\n",
    "df_dept = pd.read_csv('../data/cleaned/departments.csv')\n",
    "df_sla = pd.read_csv('../data/cleaned/sla_targets.csv')\n",
    "\n",
    "# Date conversions\n",
    "df_tickets['created_date'] = pd.to_datetime(df_tickets['created_date'])\n",
    "df_tickets['resolved_date'] = pd.to_datetime(df_tickets['resolved_date'], errors='coerce')\n",
    "df_tickets['closed_date'] = pd.to_datetime(df_tickets['closed_date'], errors='coerce')\n",
    "df_tickets['month_year'] = df_tickets['created_date'].dt.to_period('M').astype(str)\n",
    "\n",
    "print(f\"Loaded {len(df_tickets):,} tickets, {len(df_agents)} agents, {len(df_dept)} departments.\")\n",
    "df_tickets.head(3)"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "### 2. High-Level KPI Calculations\n",
    "Calculate core business metrics following defensible enterprise ITIL definitions."
   ]
  },
  {
   "cell_type": "code",
   "execution_count": 3,
   "metadata": {},
   "outputs": [],
   "source": [
    "total_tickets = len(df_tickets)\n",
    "open_tickets = len(df_tickets[df_tickets['status'].isin(['Open', 'In Progress', 'Reopened'])])\n",
    "resolved_tickets = len(df_tickets[df_tickets['status'].isin(['Resolved', 'Closed'])])\n",
    "\n",
    "resolved_df = df_tickets[df_tickets['status'].isin(['Resolved', 'Closed'])]\n",
    "avg_res_time = resolved_df['resolution_time_hours'].mean()\n",
    "median_res_time = resolved_df['resolution_time_hours'].median()\n",
    "avg_frt = df_tickets['first_response_time_minutes'].mean()\n",
    "\n",
    "total_evaluated = len(df_tickets[df_tickets['sla_status'].isin(['Met', 'Breached'])])\n",
    "breaches = (df_tickets['sla_status'] == 'Breached').sum()\n",
    "sla_compliance = (df_tickets['sla_status'] == 'Met').sum() / total_evaluated * 100\n",
    "\n",
    "csat_avg = df_tickets['customer_satisfaction'].dropna().mean()\n",
    "reopen_rate = (df_tickets['reopened_count'] > 0).mean() * 100\n",
    "escalation_rate = (df_tickets['escalation_flag'] == 'Yes').mean() * 100\n",
    "\n",
    "print(f\"Total Tickets: {total_tickets:,}\")\n",
    "print(f\"Open Tickets (Backlog): {open_tickets:,}\")\n",
    "print(f\"Resolved Tickets: {resolved_tickets:,} ({resolved_tickets/total_tickets*100:.2f}%)\")\n",
    "print(f\"Average Resolution Time: {avg_res_time:.2f} hrs (Median: {median_res_time:.2f} hrs)\")\n",
    "print(f\"Average First Response: {avg_frt:.1f} mins\")\n",
    "print(f\"SLA Compliance Rate: {sla_compliance:.2f}%\")\n",
    "print(f\"Customer Satisfaction (CSAT): {csat_avg:.2f} / 5.0\")\n",
    "print(f\"Ticket Reopen Rate: {reopen_rate:.2f}%\")\n",
    "print(f\"Ticket Escalation Rate: {escalation_rate:.2f}%\")"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "### 3. Monthly Ticket Intake & SLA Compliance Trends"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": 4,
   "metadata": {},
   "outputs": [],
   "source": [
    "monthly = df_tickets.groupby('month_year').agg(\n",
    "    total=('ticket_id', 'count'),\n",
    "    breaches=('sla_status', lambda x: (x == 'Breached').sum()),\n",
    "    compliance=('sla_status', lambda x: ((x == 'Met').sum() / len(x)) * 100)\n",
    ").reset_index()\n",
    "\n",
    "fig, ax1 = plt.subplots(figsize=(12, 5))\n",
    "ax2 = ax1.twinx()\n",
    "ax1.bar(monthly['month_year'], monthly['total'], color=BLUE, alpha=0.8, label='Total Tickets')\n",
    "ax1.bar(monthly['month_year'], monthly['breaches'], color=CORAL, alpha=0.9, label='SLA Breaches')\n",
    "ax2.plot(monthly['month_year'], monthly['compliance'], color=TEAL, marker='o', linewidth=2.5, label='SLA Compliance %')\n",
    "ax1.set_title('Monthly Ticket Intake & SLA Compliance Trend', fontsize=13, fontweight='bold', color=NAVY)\n",
    "ax1.tick_params(axis='x', rotation=45)\n",
    "ax2.set_ylim(50, 100)\n",
    "plt.show()"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "### 4. Departmental Volume vs. Per-Capita IT Demand"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": 5,
   "metadata": {},
   "outputs": [],
   "source": [
    "dept_agg = df_tickets.groupby('department').size().reset_index(name='tickets')\n",
    "dept_m = pd.merge(dept_agg, df_dept, left_on='department', right_on='department_name')\n",
    "dept_m['tickets_per_employee'] = dept_m['tickets'] / dept_m['employee_count']\n",
    "dept_m = dept_m.sort_values(by='tickets_per_employee', ascending=False)\n",
    "\n",
    "plt.figure(figsize=(10, 5))\n",
    "sns.barplot(data=dept_m, x='tickets_per_employee', y='department', palette='Blues_r')\n",
    "plt.title('Normalized IT Demand: Tickets per Employee by Department', fontsize=12, fontweight='bold', color=NAVY)\n",
    "plt.xlabel('Tickets per Headcount')\n",
    "plt.show()"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "### 5. Priority vs. Resolution Time & SLA Breach Propensity"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": 6,
   "metadata": {},
   "outputs": [],
   "source": [
    "pri_analysis = df_tickets.groupby('priority').agg(\n",
    "    count=('ticket_id', 'count'),\n",
    "    avg_resolution=('resolution_time_hours', 'mean'),\n",
    "    breach_rate=('sla_status', lambda x: (x == 'Breached').mean() * 100)\n",
    ").reindex(['Critical', 'High', 'Medium', 'Low'])\n",
    "\n",
    "display(pri_analysis)"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "### 6. Customer Satisfaction (CSAT) Drivers\n",
    "Evaluating the degradation in satisfaction across SLA breaches and multiple reopens."
   ]
  },
  {
   "cell_type": "code",
   "execution_count": 7,
   "metadata": {},
   "outputs": [],
   "source": [
    "print(\"CSAT by SLA Status:\")\n",
    "print(df_tickets.groupby('sla_status')['customer_satisfaction'].mean())\n",
    "\n",
    "print(\"\\nCSAT by Reopen Count:\")\n",
    "print(df_tickets.groupby('reopened_count')['customer_satisfaction'].mean())"
   ]
  }
 ],
 "metadata": {
  "language_info": {
   "name": "python",
   "version": "3.11.18"
  }
 },
 "nbformat": 4,
 "nbformat_minor": 4
}

with open(os.path.join(NB_DIR, "exploratory_data_analysis.ipynb"), "w", encoding="utf-8") as f:
    json.dump(notebook_content, f, indent=2)

print(f"Generated {os.path.join(NB_DIR, 'exploratory_data_analysis.ipynb')}")
