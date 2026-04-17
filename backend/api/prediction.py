from fastapi import APIRouter
from services.federated_service import fed_service
from services.data_gen import generate_hospital_data
from pydantic import BaseModel

router = APIRouter()

@router.post("/predict")
def predict_disease():
    # Simulate inference on new data
    data = generate_hospital_data(num_patients=20) # Small batch for prediction
    predictions = fed_service.predict(data)
    
    # Format response with dummy patient IDs
    results = [
        {"patient_id": f"P-{1000+i}", "risk": "High" if p == 1 else "Low"}
        for i, p in enumerate(predictions)
    ]
    
    return {"status": "success", "predictions": results}

@router.get("/graph-data")
def get_graph_data():
    # Return data structure suitable for D3/Force-Graph
    data = generate_hospital_data(num_patients=30)
    
    nodes = []
    for i in range(data.num_nodes):
        nodes.append({
            "id": i,
            "label": f"Patient {i}",
            "val": 10 if data.y[i] == 1 else 5,
            "color": "#ff4d4d" if data.y[i] == 1 else "#4dabff"
        })
        
    links = []
    edge_index = data.edge_index.numpy()
    for i in range(edge_index.shape[1]):
        links.append({
            "source": int(edge_index[0, i]),
            "target": int(edge_index[1, i])
        })
        
    return {"nodes": nodes, "links": links}
