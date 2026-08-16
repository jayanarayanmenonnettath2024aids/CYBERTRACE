from sqlalchemy import Column, Integer, String, Float, Text, Boolean
from .database import Base

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    root_cause = Column(Text, nullable=True)
    attack_vector = Column(Text, nullable=True) # JSON string
    confidence = Column(Float, nullable=True)
    remediation_commands = Column(Text, nullable=True) # JSON string
    executive_summary = Column(Text, nullable=True)
    graph_data = Column(Text, nullable=True) # JSON string of nodes and edges
