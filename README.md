# FedSCIN: Federated Secure Collaborative Intelligence Network

## Project Overview
FedSCIN is a privacy-preserving healthcare analytics platform that leverages **Federated Graph Neural Networks (FedGNN)**. It allows multiple healthcare institutions (nodes) to collaboratively train intelligence models without sharing sensitive raw patient data.

### Key Technologies
- **Frontend**: React (Vite), Tailwind-style CSS, Recharts, React-Force-Graph.
- **Backend**: FastAPI (Python), SQLAlchemy, JWT Auth.
- **AI/ML**: PyTorch, PyTorch Geometric (GNN).
- **Algorithm**: Federated Averaging (FedAvg).

---

## How It Works

### 1. Graph Neural Network (GNN)
The system represents patients as nodes and their relationships (similarity, shared symptoms, or shared doctors) as edges. A **GraphSAGE** model is used to learn node representations for disease risk classification.

### 2. Federated Learning (FL)
- **Local Training**: Each hospital trains the GNN on its local graph data.
- **Privacy**: No raw patient data leaves the hospital.
- **Aggregation**: Only model weights (parameters) are sent to the central server.
- **FedAvg**: The server averages weights from all hospitals to update a Global Model, which is then sent back to hospitals.

---

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js (v16+)
- npm

### Backend Setup
1. Navigate to `/backend`:
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn main:app --reload
   ```

### Frontend Setup
1. Navigate to `/frontend`:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## Features
- **Modern Dashboard**: Real-time training metrics and graph visualization.
- **Secure Auth**: JWT-based login for healthcare centers.
- **Simulation Mode**: Run federated rounds to see the global model improve.
- **Interactive Graph**: Visualize patient networks dynamically.
