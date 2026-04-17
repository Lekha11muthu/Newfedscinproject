import torch
import torch.nn.functional as F
from torch_geometric.nn import SAGEConv, global_mean_pool

class HealthcareGNN(torch.nn.Module):
    def __init__(self, in_channels, hidden_channels, out_channels):
        super(HealthcareGNN, self).__init__()
        self.conv1 = SAGEConv(in_channels, hidden_channels)
        self.conv2 = SAGEConv(hidden_channels, hidden_channels)
        self.conv3 = SAGEConv(hidden_channels, out_channels)

    def forward(self, x, edge_index, batch=None):
        # 1. Node feature transformation
        x = self.conv1(x, edge_index)
        x = x.relu()
        x = F.dropout(x, p=0.2, training=self.training)
        
        x = self.conv2(x, edge_index)
        x = x.relu()
        x = F.dropout(x, p=0.2, training=self.training)
        
        x = self.conv3(x, edge_index)
        
        # 2. Graph-level pooling (if doing graph classification)
        # For node classification, we skip this.
        # if batch is not None:
        #     x = global_mean_pool(x, batch)
            
        return F.log_softmax(x, dim=1)

def get_model(in_channels=16, hidden_channels=32, out_channels=2):
    return HealthcareGNN(in_channels, hidden_channels, out_channels)
