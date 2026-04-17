from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
import datetime
from db.session import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    hospital_name = Column(String)
    role = Column(String, default="client") # client or admin

class ModelMetadata(Base):
    __tablename__ = "model_metadata"

    id = Column(Integer, primary_key=True, index=True)
    version = Column(Integer, default=1)
    accuracy = Column(Float)
    loss = Column(Float)
    round_number = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class ClientUpdate(Base):
    __tablename__ = "client_updates"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("users.id"))
    round_number = Column(Integer)
    accuracy = Column(Float)
    loss = Column(Float)
    weights_path = Column(String) # Path to saved weights file
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class PatientDataMetadata(Base):
    __tablename__ = "patient_data_metadata"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("users.id"))
    num_nodes = Column(Integer)
    num_edges = Column(Integer)
    file_name = Column(String)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
