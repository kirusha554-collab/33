from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import jwt
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Secret
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-super-secret-key-change-in-production')
JWT_ALGORITHM = "HS256"

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

security = HTTPBearer()

# Categories
CATEGORIES = ["Электроника", "Одежда", "Мебель"]

# Define Models
class Ad(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    price: float
    category: str
    location: str
    image_url: str
    contact_phone: Optional[str] = None
    contact_email: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AdCreate(BaseModel):
    title: str
    description: str
    price: float
    category: str
    location: str
    image_url: str
    contact_phone: Optional[str] = None
    contact_email: Optional[str] = None

class AdUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None
    location: Optional[str] = None
    image_url: Optional[str] = None
    contact_phone: Optional[str] = None
    contact_email: Optional[str] = None

class AdminLogin(BaseModel):
    email: str
    password: str

class AdminRegister(BaseModel):
    email: str
    password: str
    name: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

# Helper functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(admin_id: str, email: str) -> str:
    payload = {
        "sub": admin_id,
        "email": email,
        "exp": datetime.now(timezone.utc).timestamp() + 86400  # 24 hours
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        admin_id = payload.get("sub")
        if admin_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        admin = await db.admins.find_one({"id": admin_id}, {"_id": 0})
        if admin is None:
            raise HTTPException(status_code=401, detail="Admin not found")
        return admin
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Public routes
@api_router.get("/")
async def root():
    return {"message": "Ads API is running"}

@api_router.get("/categories")
async def get_categories():
    return {"categories": CATEGORIES}

@api_router.get("/ads", response_model=List[Ad])
async def get_ads(
    category: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    location: Optional[str] = None,
    search: Optional[str] = None
):
    query = {}
    
    if category:
        query["category"] = category
    
    if min_price is not None or max_price is not None:
        query["price"] = {}
        if min_price is not None:
            query["price"]["$gte"] = min_price
        if max_price is not None:
            query["price"]["$lte"] = max_price
        if not query["price"]:
            del query["price"]
    
    if location:
        query["location"] = {"$regex": location, "$options": "i"}
    
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    
    ads = await db.ads.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for ad in ads:
        if isinstance(ad.get('created_at'), str):
            ad['created_at'] = datetime.fromisoformat(ad['created_at'].replace('Z', '+00:00'))
        if isinstance(ad.get('updated_at'), str):
            ad['updated_at'] = datetime.fromisoformat(ad['updated_at'].replace('Z', '+00:00'))
    
    return ads

@api_router.get("/ads/{ad_id}", response_model=Ad)
async def get_ad(ad_id: str):
    ad = await db.ads.find_one({"id": ad_id}, {"_id": 0})
    if not ad:
        raise HTTPException(status_code=404, detail="Ad not found")
    
    if isinstance(ad.get('created_at'), str):
        ad['created_at'] = datetime.fromisoformat(ad['created_at'].replace('Z', '+00:00'))
    if isinstance(ad.get('updated_at'), str):
        ad['updated_at'] = datetime.fromisoformat(ad['updated_at'].replace('Z', '+00:00'))
    
    return ad

@api_router.get("/locations")
async def get_locations():
    locations = await db.ads.distinct("location")
    return {"locations": locations}

# Admin auth routes
@api_router.post("/admin/register", response_model=TokenResponse)
async def register_admin(data: AdminRegister):
    existing = await db.admins.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    admin_id = str(uuid.uuid4())
    admin_doc = {
        "id": admin_id,
        "email": data.email,
        "password": hash_password(data.password),
        "name": data.name,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.admins.insert_one(admin_doc)
    token = create_token(admin_id, data.email)
    
    return TokenResponse(access_token=token)

@api_router.post("/admin/login", response_model=TokenResponse)
async def login_admin(data: AdminLogin):
    admin = await db.admins.find_one({"email": data.email})
    if not admin:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(data.password, admin["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(admin["id"], admin["email"])
    return TokenResponse(access_token=token)

@api_router.get("/admin/me")
async def get_admin_profile(admin = Depends(get_current_admin)):
    return {"id": admin["id"], "email": admin["email"], "name": admin["name"]}

# Admin protected routes
@api_router.post("/admin/ads", response_model=Ad)
async def create_ad(data: AdCreate, admin = Depends(get_current_admin)):
    if data.category not in CATEGORIES:
        raise HTTPException(status_code=400, detail=f"Invalid category. Must be one of: {CATEGORIES}")
    
    ad = Ad(**data.model_dump())
    ad_doc = ad.model_dump()
    ad_doc['created_at'] = ad_doc['created_at'].isoformat()
    ad_doc['updated_at'] = ad_doc['updated_at'].isoformat()
    
    await db.ads.insert_one(ad_doc)
    return ad

@api_router.put("/admin/ads/{ad_id}", response_model=Ad)
async def update_ad(ad_id: str, data: AdUpdate, admin = Depends(get_current_admin)):
    existing = await db.ads.find_one({"id": ad_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Ad not found")
    
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    
    if "category" in update_data and update_data["category"] not in CATEGORIES:
        raise HTTPException(status_code=400, detail=f"Invalid category. Must be one of: {CATEGORIES}")
    
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.ads.update_one({"id": ad_id}, {"$set": update_data})
    
    updated = await db.ads.find_one({"id": ad_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'].replace('Z', '+00:00'))
    if isinstance(updated.get('updated_at'), str):
        updated['updated_at'] = datetime.fromisoformat(updated['updated_at'].replace('Z', '+00:00'))
    
    return updated

@api_router.delete("/admin/ads/{ad_id}")
async def delete_ad(ad_id: str, admin = Depends(get_current_admin)):
    result = await db.ads.delete_one({"id": ad_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Ad not found")
    return {"message": "Ad deleted successfully"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
