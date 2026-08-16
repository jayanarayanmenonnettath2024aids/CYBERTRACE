from pydantic import BaseModel
from typing import List, Optional

class Event(BaseModel):
    timestamp: str
    source_ip: str
    destination_ip: str
    user_id: str
    process_name: str
    parent_process: str
    command_line: str
    hash: str
    auth_status: str

class AgentResponse(BaseModel):
    root_cause: str
    attack_vector: List[str]
    confidence: float
    remediation_commands: List[str]
    executive_summary: str

class IncidentResponse(BaseModel):
    id: int
    agent_analysis: Optional[AgentResponse]
    graph_data: dict

    class Config:
        from_attributes = True
