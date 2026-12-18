# CloudMonitor Pro

**A centralized AWS resource monitoring dashboard built with Python, Flask, Boto3, and vanilla JavaScript.**

CloudMonitor Pro brings visibility into selected AWS resources and their CloudWatch metrics through a single web interface. It provides inventory views for Amazon EC2, Amazon S3, Amazon RDS, and AWS Lambda, alongside metric charts and a view of configured CloudWatch alarms.

> **Project focus:** Cloud resource visibility, AWS SDK integration, REST API development, and monitoring/observability fundamentals.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [How It Works](#how-it-works)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Setup and Installation](#setup-and-installation)
- [AWS Permissions](#aws-permissions)
- [API Reference](#api-reference)
- [Configuration Notes](#configuration-notes)
- [Security Considerations](#security-considerations)
- [Current Scope and Limitations](#current-scope-and-limitations)
- [Possible Enhancements](#possible-enhancements)
- [Author](#author)

---

## Overview

Managing cloud resources across multiple AWS services can require switching between different service consoles. CloudMonitor Pro explores how a single application can aggregate resource inventory and monitoring data into a centralized dashboard.

The application uses a **Flask REST API** as the backend integration layer. The backend calls AWS services through **Boto3**, formats the responses as JSON, and exposes endpoints consumed by a browser-based frontend.

The dashboard currently covers:

| AWS service | Information surfaced |
|---|---|
| **Amazon EC2** | Instance ID, name tag, state, instance type, IP addresses, Availability Zone, and launch time |
| **Amazon S3** | Bucket name, region, creation date, and an object count |
| **Amazon RDS** | Database identifier, engine, status, instance class, endpoint, port, allocated storage, and Multi-AZ setting |
| **AWS Lambda** | Function name, runtime, memory, timeout, handler, state, last modified time, and ARN |
| **Amazon CloudWatch** | EC2, RDS, and Lambda metric datapoints |
| **CloudWatch Alarms** | Alarm name, current state, and state reason |

The application is configured for the AWS **`ap-south-1`** region in its service clients. The current frontend API client also points to a locally running backend.

## Features

### Centralized resource inventory
- View EC2 instances and their configuration details.
- Browse S3 buckets and their reported region and object count.
- Inspect RDS database metadata.
- List Lambda functions and their runtime configuration.

### CloudWatch metric visibility
- **EC2:** CPU utilization, network in/out, disk read operations, and disk write operations.
- **RDS:** CPU utilization, database connections, free storage, read IOPS, and write IOPS.
- **Lambda:** invocations, errors, duration, throttles, and concurrent executions.
- Retrieve metric datapoints over a recent 30-minute window, using five-minute periods in the backend queries.

### Dashboard and alert overview
- Aggregate resource counts and selected metric summaries.
- Display metric data in charts.
- Review configured CloudWatch alarms and their states.
- Use service-specific views to inspect resources in more detail.

### Browser-based interface
- Sidebar navigation for Dashboard, EC2, S3, RDS, Lambda, CloudWatch, Alerts, and Settings.
- Resource selectors for drilling into an individual EC2 instance, RDS database, or Lambda function.
- Global resource search and status/telemetry indicators.
- Automatic refresh of the currently selected view every 30 seconds.

---

## Architecture

The project follows a simple **frontend → Flask API → AWS SDK → AWS services** architecture.

```mermaid
flowchart TB
    subgraph Browser["Browser / Frontend"]
        UI["HTML + CSS Dashboard"]
        JS["Vanilla JavaScript"]
        Charts["Chart.js Visualizations"]
        UI --> JS
        JS --> Charts
    end

    subgraph Backend["Python Backend"]
        API["Flask Application"]
        Routes["Flask Blueprints / REST Routes"]
        Services["AWS Service Classes"]
        API --> Routes
        Routes --> Services
    end

    subgraph AWS["AWS Account · ap-south-1"]
        EC2["Amazon EC2"]
        S3["Amazon S3"]
        RDS["Amazon RDS"]
        Lambda["AWS Lambda"]
        CW["Amazon CloudWatch\nMetrics and Alarms"]
    end

    JS <-->|"HTTP / JSON"| API
    Services -->|"Boto3 API calls"| EC2
    Services -->|"Boto3 API calls"| S3
    Services -->|"Boto3 API calls"| RDS
    Services -->|"Boto3 API calls"| Lambda
    Services -->|"Metric and alarm queries"| CW
```

### Architecture responsibilities

| Layer | Responsibility |
|---|---|
| Frontend | Renders dashboard pages, resource tables, selectors, charts, and alert views. |
| API client | Sends HTTP requests to the Flask backend and handles JSON responses and request timeouts. |
| Flask application | Enables CORS and registers the API blueprints. |
| Route layer | Exposes resource-specific REST endpoints and passes requests to service classes. |
| AWS service layer | Uses Boto3 clients to query AWS resource metadata, CloudWatch metrics, and alarms. |
| AWS account | Supplies the live resource and monitoring data returned by the APIs. |

**Data flow:** A user opens a dashboard view → JavaScript requests the relevant Flask endpoint → a route invokes its service class → Boto3 calls the AWS API → the backend returns JSON → the frontend updates the page and charts.

---

## How It Works

1. **Frontend loads:** The browser loads the dashboard HTML, stylesheets, Chart.js, and JavaScript modules.
2. **Backend starts:** Flask initializes the application and registers blueprints for EC2, S3, RDS, Lambda, CloudWatch, dashboard data, health, and alarms.
3. **AWS clients initialize:** The service classes create Boto3 clients in `ap-south-1`.
4. **Resources are queried:** When a view loads, the frontend calls the matching REST endpoint.
5. **AWS data is collected:** Boto3 retrieves resource descriptions or CloudWatch metric datapoints.
6. **JSON is returned:** Flask serializes the service results into JSON responses.
7. **Dashboard updates:** JavaScript renders the resource information and charts. The active view is refreshed periodically.

The dashboard aggregation service also combines resource inventories, selected metric summaries, and alarm information for the overview page.

---

## Technology Stack

| Technology | Usage |
|---|---|
| **Python** | Backend programming language |
| **Flask** | REST API and application routing |
| **Flask-CORS** | Allows the separately served frontend to call the backend during local development |
| **Boto3** | Python SDK for communicating with AWS services |
| **Botocore** | AWS SDK request handling and exception types, installed with Boto3 |
| **HTML5** | Dashboard page structure |
| **CSS3** | Layout, styling, and responsive presentation |
| **JavaScript (Vanilla)** | API calls, navigation, view controllers, and DOM updates |
| **Chart.js** | Metric visualizations |
| **Amazon EC2, S3, RDS, Lambda** | Resource inventory sources |
| **Amazon CloudWatch** | Resource metrics and alarm information |

---

## Repository Structure

The repository is organized into separate backend and frontend areas:

```text
CloudMonitor-Pro/
├── backend/
│   ├── app.py
│   ├── aws/
│   │   ├── ec2.py
│   │   ├── s3.py
│   │   ├── rds.py
│   │   ├── lambda_service.py
│   │   ├── cloudwatch.py
│   │   └── alarms.py
│   ├── routes/
│   │   ├── ec2_routes.py
│   │   ├── s3_routes.py
│   │   ├── rds_routes.py
│   │   ├── rds_metrics_routes.py
│   │   ├── lambda_routes.py
│   │   ├── lambda_metrics_routes.py
│   │   ├── cloudwatch_routes.py
│   │   ├── dashboard_routes.py
│   │   ├── health_routes.py
│   │   └── alarm_routes.py
│   └── services/
│       ├── dashboard_service.py
│       └── health_service.py
├── frontend/
│   ├── index.html
│   ├── css/
│   │   ├── style.css
│   │   ├── dashboard.css
│   │   ├── components.css
│   │   └── responsive.css
│   └── js/
│       ├── utils.js
│       ├── toast.js
│       ├── api.js
│       ├── chart-helpers.js
│       ├── chart.js
│       ├── dashboard.js
│       ├── ec2.js
│       ├── s3.js
│       ├── rds.js
│       ├── lambda.js
│       ├── cloudwatch.js
│       ├── alerts.js
│       ├── search.js
│       └── app.js
├── requirements.txt
├── .gitignore
└── readme.md
```

**Key implementation files**
- `backend/app.py` — creates the Flask app, enables CORS, registers blueprints, and exposes the root status response.
- `backend/aws/` — contains the Boto3 service classes for AWS resource and monitoring queries.
- `backend/routes/` — maps HTTP endpoints to the relevant service methods.
- `backend/services/dashboard_service.py` — aggregates resource inventories, selected metric values, chart datapoints, and alarms.
- `frontend/js/api.js` — centralizes frontend API requests and endpoint helper functions.
- `frontend/js/app.js` — controls navigation, view initialization, and periodic refresh.
- `frontend/index.html` — defines the dashboard's page sections and loads the frontend modules.

---

## Prerequisites

Before running the project, make sure you have:

- Python 3.10 or later.
- pip and Python virtual-environment support.
- AWS account access with permission to describe the resources and read the metrics used by the dashboard.
- AWS credentials configured locally through the AWS CLI profile or another supported Boto3 credential provider.
- A modern web browser.

> **Dependency note:** The checked-in root `requirements.txt` includes Flask and Boto3, but the backend imports `flask_cors`. Install `Flask-Cors` separately as shown below, or add it to `requirements.txt` before sharing a reproducible setup.

---

## Setup and Installation

### 1. Clone the repository

```bash
git clone https://github.com/omkrve/CloudMonitor-Pro.git
cd CloudMonitor-Pro
```

### 2. Create and activate a virtual environment

**Windows (PowerShell):**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install Python dependencies

Run this from the repository root:

```bash
pip install -r requirements.txt
pip install Flask-Cors
```

### 4. Configure AWS credentials

If you use the AWS CLI, configure a named profile:

```bash
aws configure --profile cloudmonitor
```

Enter the access key, secret key, default region (`ap-south-1`), and output format when prompted. Then select that profile in your terminal session.

**Windows PowerShell:**

```powershell
$env:AWS_PROFILE = "cloudmonitor"
```

**macOS / Linux:**

```bash
export AWS_PROFILE=cloudmonitor
```

You can verify that the credentials resolve by running:

```bash
aws sts get-caller-identity --profile cloudmonitor
```

Boto3 uses its standard credential provider chain. On an AWS-hosted deployment, prefer an attached IAM role instead of long-lived access keys.

### 5. Start the Flask backend

Open a terminal from the repository root:

```bash
cd backend
python app.py
```

The current application entry point binds to:

```text
http://127.0.0.1:5000
```

A successful root request returns project status and a list of available endpoints. You can also check:

```text
http://127.0.0.1:5000/health
```

### 6. Start the frontend

Open a **second terminal** from the repository root:

```bash
cd frontend
python -m http.server 5500
```

Open the dashboard in your browser:

```text
http://127.0.0.1:5500
```

The frontend API client currently uses `http://127.0.0.1:5000` as its API base URL. Keep the backend running while using the dashboard.

---

## AWS Permissions

The application reads AWS resource information and CloudWatch data. It does not need broad administrator access for its read-only monitoring operations.

A starting point for an IAM policy is to allow the relevant read/list actions:

| Service | Example read actions used by the application |
|---|---|
| EC2 | `ec2:DescribeInstances` |
| S3 | `s3:ListAllMyBuckets`, `s3:GetBucketLocation`, `s3:ListBucket` |
| RDS | `rds:DescribeDBInstances` |
| Lambda | `lambda:ListFunctions` |
| CloudWatch | `cloudwatch:GetMetricStatistics`, `cloudwatch:DescribeAlarms` |

Review AWS service authorization requirements and scope resources as narrowly as the APIs allow before using the application outside a learning environment. The exact policy may need adjustment based on account configuration and AWS authorization behavior.

---

## API Reference

The Flask backend exposes the following routes:

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/` | Returns application name, version, status, and endpoint overview |
| `GET` | `/health` | Backend health response |
| `GET` | `/api/dashboard` | Aggregated dashboard data |
| `GET` | `/api/ec2` | EC2 instance inventory |
| `GET` | `/api/ec2/metrics/<instance_id>` | EC2 metric datapoints |
| `GET` | `/api/cpu/<instance_id>` | EC2 CPU utilization datapoints |
| `GET` | `/api/s3` | S3 bucket inventory |
| `GET` | `/api/rds` | RDS database inventory |
| `GET` | `/api/rds/<db_identifier>/metrics` | RDS metric datapoints |
| `GET` | `/api/lambda` | Lambda function inventory |
| `GET` | `/api/lambda/<function_name>/metrics` | Lambda metric datapoints |
| `GET` | `/api/alarms` | CloudWatch alarm names, states, and reasons |

### Example requests

```bash
curl http://127.0.0.1:5000/health
curl http://127.0.0.1:5000/api/ec2
curl http://127.0.0.1:5000/api/s3
curl http://127.0.0.1:5000/api/rds
curl http://127.0.0.1:5000/api/lambda
curl http://127.0.0.1:5000/api/alarms
```

For resource-specific metrics, replace the path parameter with an identifier from the corresponding inventory endpoint:

```bash
curl http://127.0.0.1:5000/api/ec2/metrics/i-xxxxxxxxxxxxxxxxx
curl http://127.0.0.1:5000/api/rds/<db-identifier>/metrics
curl http://127.0.0.1:5000/api/lambda/<function-name>/metrics
```

All endpoints return JSON. AWS access errors, missing permissions, or resources without available datapoints can affect the returned data.

---

## Configuration Notes

The current repository contains a few development-time settings worth knowing:

- **AWS region:** Boto3 service classes default to `ap-south-1`.
- **Frontend API URL:** `frontend/js/api.js` sets `API_BASE` to `http://127.0.0.1:5000`.
- **Backend host and port:** `backend/app.py` runs on `127.0.0.1:5000`.
- **CORS:** Flask-CORS is enabled in the backend to support the separately served local frontend.
- **Refresh interval:** The frontend refreshes the active view every 30 seconds.
- **Metric query window:** The CloudWatch service requests the previous 30 minutes of datapoints with a 300-second period.

If you change the backend host, port, or deployment environment, update the frontend API base URL and CORS configuration accordingly.

---

## Security Considerations

This repository is configured as a local development project. Before deploying it for shared or production use:

1. **Do not commit AWS access keys or secret keys.** Use IAM roles for AWS-hosted workloads or a secure credential provider.
2. **Do not run Flask's development server in production.** Use a production WSGI server and a properly configured reverse proxy where appropriate.
3. **Disable debug mode** and avoid exposing detailed exception messages to end users.
4. **Restrict CORS origins.** Replace unrestricted development CORS settings with the exact trusted frontend origin.
5. **Use least-privilege IAM permissions.** Grant only the read actions required by the dashboard.
6. **Add authentication and authorization** before making the dashboard accessible to multiple users or over the public internet.
7. **Use HTTPS** and secure network rules for any remotely hosted deployment.

The current backend binds to loopback (`127.0.0.1`) and runs with Flask debug enabled, so it should not be treated as a production deployment configuration.

---

## Current Scope and Limitations

This section distinguishes implemented behavior from possible future work:

- The application currently focuses on **read-only inventory and monitoring**. It does not provision, modify, start, stop, or delete AWS resources.
- The AWS service clients currently use the `ap-south-1` default region; multi-region selection is not implemented in the inspected service classes.
- The S3 object count is based on the `list_objects_v2` response currently retrieved by the service. It does not iterate through pagination, so buckets with more than one page of objects may be undercounted.
- The dashboard aggregation uses the first returned EC2 instance, RDS database, and Lambda function for its top-level metric summaries. Individual resource views allow a resource to be selected.
- The Settings view is a placeholder for future account and notification preferences.
- The frontend API base URL is local (`127.0.0.1`), and the backend is configured for local development.
- The checked-in dependency list should be updated to include Flask-Cors so a fresh installation can reproduce the backend environment.
- No automated test suite or deployment pipeline is documented in the inspected repository.

---

## Possible Enhancements

Potential next steps to evolve the project:

- Move the AWS region and API base URL into environment-based configuration.
- Add pagination for S3 object listings and other AWS inventory APIs where needed.
- Add support for selecting AWS regions and comparing resources across regions.
- Add user authentication, role-based access, and audit logging.
- Add configurable CloudWatch alarm thresholds and optional notification delivery.
- Add automated tests for route handlers and AWS service classes using mocked Boto3 clients.
- Add structured logging and clearer handling for AWS permission and throttling errors.
- Package and deploy the backend using a production WSGI server.
- Add Docker-based development and deployment workflows.
- Add CI checks for formatting, linting, and automated tests.

---

## Author

**Omkar Kirve**

- GitHub: [@omkrve](https://github.com/omkrve)
- LinkedIn: [linkedin.com/in/omkrkirve](https://linkedin.com/in/omkrkirve)

---

*CloudMonitor Pro is a learning and portfolio project demonstrating AWS service integration, Python backend development, REST API design, and cloud monitoring concepts.*
