import torch
import copy
from models.gnn_model import get_model
from services.data_gen import generate_hospital_data

class FederatedService:
    def __init__(self, in_channels=16, hidden_channels=32, out_channels=2):
        self.global_model = get_model(in_channels, hidden_channels, out_channels)
        self.client_weights = {}
        self.current_round = 0
        self.in_channels = in_channels
        self.hidden_channels = hidden_channels
        self.out_channels = out_channels

    def local_train(self, client_id, data, epochs=5):
        # Initialize local model with global weights
        local_model = get_model(self.in_channels, self.hidden_channels, self.out_channels)
        local_model.load_state_dict(self.global_model.state_dict())
        
        optimizer = torch.optim.Adam(local_model.parameters(), lr=0.01)
        local_model.train()
        
        for epoch in range(epochs):
            optimizer.zero_grad()
            out = local_model(data.x, data.edge_index)
            loss = torch.nn.functional.nll_loss(out[data.train_mask], data.y[data.train_mask])
            loss.backward()
            optimizer.step()
            
        # Store weights for aggregation
        self.client_weights[client_id] = copy.deepcopy(local_model.state_dict())
        
        # Calculate local metrics
        local_model.eval()
        with torch.no_grad():
            out = local_model(data.x, data.edge_index)
            pred = out.argmax(dim=1)
            correct = (pred[data.val_mask] == data.y[data.val_mask]).sum()
            acc = int(correct) / int(data.val_mask.sum())
            
        return {"loss": loss.item(), "accuracy": acc}

    def aggregate(self):
        if not self.client_weights:
            return None
            
        global_dict = self.global_model.state_dict()
        
        for key in global_dict.keys():
            # Sum up weights from all clients
            weights_sum = sum(client_dict[key] for client_dict in self.client_weights.values())
            # Average them
            global_dict[key] = weights_sum / len(self.client_weights)
            
        self.global_model.load_state_dict(global_dict)
        self.client_weights = {} # Clear for next round
        self.current_round += 1
        return self.current_round

    def predict(self, data):
        self.global_model.eval()
        with torch.no_grad():
            out = self.global_model(data.x, data.edge_index)
            pred = out.argmax(dim=1)
            return pred.tolist()

# Singleton instance for simple simulation
fed_service = FederatedService()
