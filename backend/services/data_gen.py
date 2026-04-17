import torch
from torch_geometric.data import Data
import numpy as np
import networkx as nx

def generate_hospital_data(num_patients=100, num_features=16, num_classes=2):
    # Nodes: patients
    # Features: Age, BMI, Blood Pressure, etc. (normalized)
    x = torch.randn((num_patients, num_features))
    
    # Edges: Similarity based on genetic markers or geographical proximity
    # For simulation, we'll use a random graph
    edge_index = torch.tensor(
        np.array(nx.gnp_random_graph(num_patients, 0.05).edges).T,
        dtype=torch.long
    )
    
    # Labels: Disease risk (0 or 1)
    y = torch.randint(0, num_classes, (num_patients,))
    
    # Split into train/val
    train_mask = torch.zeros(num_patients, dtype=torch.bool)
    train_mask[:int(0.8 * num_patients)] = True
    val_mask = torch.zeros(num_patients, dtype=torch.bool)
    val_mask[int(0.8 * num_patients):] = True
    
    data = Data(x=x, edge_index=edge_index, y=y, train_mask=train_mask, val_mask=val_mask)
    return data

def simulate_clients(num_clients=3):
    clients_data = {}
    for i in range(num_clients):
        clients_data[f"hospital_{i}"] = generate_hospital_data()
    return clients_data
