from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import json

from .database import engine, Base, get_db
from . import models, schemas
from .generator import generate_telemetry
from .ml import detect_anomalies
from .graph import build_causal_graph
from .agent import analyze_graph_with_agent

Base.metadata.create_all(bind=engine)

app = FastAPI(title="CYBERTRACE AI", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global in-memory storage for raw ingested events (for MVP simplicity, avoiding massive DB inserts)
INGESTED_EVENTS = []

@app.post("/ingest")
def ingest_events():
    """
    Ingests synthetic telemetry for the MVP demo.
    """
    global INGESTED_EVENTS
    INGESTED_EVENTS = generate_telemetry()
    return {"status": "success", "count": len(INGESTED_EVENTS)}

@app.post("/analyze", response_model=schemas.IncidentResponse)
def analyze_events(db: Session = Depends(get_db)):
    """
    Runs the full analysis pipeline on ingested events.
    """
    global INGESTED_EVENTS
    if not INGESTED_EVENTS:
        raise HTTPException(status_code=400, detail="No events ingested. Call /ingest first.")

    # 1. ML anomaly layer
    anomalous_events = detect_anomalies(INGESTED_EVENTS)
    
    # 2. Causal graph layer
    graph_data = build_causal_graph(anomalous_events)
    
    # 3. Agent reasoning layer
    agent_analysis = analyze_graph_with_agent(graph_data)
    
    # 4. Save to DB
    db_incident = models.Incident(
        root_cause=agent_analysis.root_cause,
        attack_vector=json.dumps(agent_analysis.attack_vector),
        confidence=agent_analysis.confidence,
        remediation_commands=json.dumps(agent_analysis.remediation_commands),
        executive_summary=agent_analysis.executive_summary,
        graph_data=json.dumps(graph_data)
    )
    db.add(db_incident)
    db.commit()
    db.refresh(db_incident)
    
    return {
        "id": db_incident.id,
        "agent_analysis": agent_analysis,
        "graph_data": graph_data
    }

@app.get("/incidents/{incident_id}", response_model=schemas.IncidentResponse)
def get_incident(incident_id: int, db: Session = Depends(get_db)):
    incident = db.query(models.Incident).filter(models.Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
        
    return {
        "id": incident.id,
        "agent_analysis": {
            "root_cause": incident.root_cause,
            "attack_vector": json.loads(incident.attack_vector) if incident.attack_vector else [],
            "confidence": incident.confidence,
            "remediation_commands": json.loads(incident.remediation_commands) if incident.remediation_commands else [],
            "executive_summary": incident.executive_summary
        },
        "graph_data": json.loads(incident.graph_data) if incident.graph_data else {}
    }
