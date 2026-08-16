# CYBERTRACE AI

An autonomous security-incident triage engine prototype. It ingests security telemetry, scores anomalies, builds a causal attack graph, runs an LLM reasoning step, and renders an interactive attack-chain graph.

## Architecture

```
Frontend (React + Vite + Tailwind + React Flow)
  ↑
  | (REST API via Axios)
  ↓
Backend (FastAPI + Python 3.11)
  ├── SQLite (Storage)
  ├── Scikit-Learn (IsolationForest Anomaly Detection)
  ├── NetworkX (Causal Graph Generation)
  └── Agent Layer (Anthropic Claude or Fallback Mock)
```

## Setup & Demo

1. **Start the application:**
   ```bash
   docker-compose up --build
   ```

2. **Access the frontend:**
   Open [http://localhost:5173](http://localhost:5173) in your browser.

3. **Run the Demo (3-Minute Walkthrough):**
   - On the web interface, click the **"Simulate Multi-Stage Attack"** button.
   - The frontend will trigger `/ingest` on the backend, generating synthetic sysmon-style telemetry containing a multi-stage attack hidden among benign events.
   - It immediately calls `/analyze`.
   - The Machine Learning layer flags anomalies based on simple features.
   - The Graph layer connects related anomalous processes and network connections.
   - The Agent layer analyzes the attack chain (using Anthropic if configured, or a mocked response).
   - The Graph renders interactively on the page, highlighting the attack path.
   - The Dossier side panel reveals the root cause, MITRE mappings, confidence score, and remediation steps.
