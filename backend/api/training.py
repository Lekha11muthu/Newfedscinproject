from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from db.session import get_db
from services.federated_service import fed_service
from services.data_gen import simulate_clients, generate_hospital_data
from pydantic import BaseModel
from typing import List, Dict

router = APIRouter()

class TrainRequest(BaseModel):
    client_id: str
    epochs: int = 5

@router.post("/train-local")
def train_local(req: TrainRequest):
    # For simulation, we generate data on the fly if not provided
    data = generate_hospital_data()
    metrics = fed_service.local_train(req.client_id, data, epochs=req.epochs)
    return {"status": "success", "client_id": req.client_id, "metrics": metrics}

@router.post("/aggregate")
def aggregate_models():
    round_no = fed_service.aggregate()
    if round_no is None:
        raise HTTPException(status_code=400, detail="No client updates to aggregate")
    return {"status": "success", "round": round_no}

@router.get("/status")
def get_service_status():
    return {
        "current_round": fed_service.current_round,
        "clients_ready": list(fed_service.client_weights.keys())
    }

@router.post("/simulate-round")
def simulate_full_round():
    # Helper to simulate 3 hospitals training and then aggregating
    results = []
    for i in range(1, 4):
        client_id = f"hospital_{i}"
        data = generate_hospital_data()
        metrics = fed_service.local_train(client_id, data, epochs=2)
        results.append({"client_id": client_id, "metrics": metrics})
    
    round_no = fed_service.aggregate()
    return {"round": round_no, "results": results}
