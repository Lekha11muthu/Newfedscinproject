from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api import auth, training, prediction

app = FastAPI(title="FedSCIN API", description="Federated Graph Neural Network for Healthcare")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Welcome to FedSCIN API"}

app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(training.router, prefix="/training", tags=["Federated Training"])
app.include_router(prediction.router, prefix="/prediction", tags=["Prediction"])
