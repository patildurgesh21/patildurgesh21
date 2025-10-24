from fastapi import FastAPI, APIRouter, HTTPException, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime, timedelta
import math
from auth import (
    get_password_hash, verify_password, create_access_token, 
    get_current_user, ACCESS_TOKEN_EXPIRE_MINUTES
)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# ==================== MODELS ====================

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: dict

class UserSettings(BaseModel):
    customIntervals: Optional[List[int]] = None  # Custom revision intervals in days
    useCustomIntervals: bool = False

class SubjectCreate(BaseModel):
    name: str

class SubjectResponse(BaseModel):
    id: str
    name: str
    createdAt: str
    topicCount: int = 0

class TopicCreate(BaseModel):
    subjectId: str
    name: str
    studiedDate: str
    confidenceLevel: int  # 1-5
    notes: Optional[str] = ""
    parentTopicId: Optional[str] = None
    level: int = 0  # 0=topic, 1=subtopic, 2=sub-subtopic
    attachments: Optional[List[dict]] = []  # Store files as base64

class TopicResponse(BaseModel):
    id: str
    subjectId: str
    name: str
    studiedDate: str
    confidenceLevel: int
    notes: str
    nextRevisionDate: str
    memoryRetentionScore: float
    parentTopicId: Optional[str] = None
    level: int
    subjectName: Optional[str] = None
    attachments: Optional[List[dict]] = []
    revisionPattern: Optional[List[int]] = [1, 3, 7, 15, 30, 60]

class DashboardStats(BaseModel):
    totalSubjects: int
    totalTopics: int
    pendingRevisionsToday: int
    averageRetention: float
    recentTopics: List[TopicResponse]


# ==================== UTILITY FUNCTIONS ====================

async def get_user_intervals(user_id: str):
    """Get user's custom intervals or return default SM-2 intervals"""
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    
    if user and user.get("useCustomIntervals") and user.get("customIntervals"):
        return user.get("customIntervals")
    
    # Default SM-2 intervals
    return [1, 3, 7, 15, 30, 60]

def calculate_revision_dates(studied_date: datetime, confidence: int, intervals: List[int] = None):
    """
    Calculate next revision date based on SM-2 inspired spaced repetition
    Intervals: 1, 3, 7, 15, 30, 60 days (scientifically proven) or custom user intervals
    Adjusted by confidence level (easiness factor simulation)
    """
    # Use provided intervals or default SM-2 intervals
    if intervals is None:
        intervals = [1, 3, 7, 15, 30, 60]
    
    # Confidence level acts as easiness factor
    # Higher confidence = can wait longer before next review
    # Lower confidence = need earlier review
    # Confidence: 1-5 maps to easiness: 0.6-1.4
    easiness_factor = 0.6 + (confidence - 1) * 0.2  # 0.6 to 1.4
    
    # For first revision, use adjusted base interval (day 1)
    # This ensures even low confidence items get reviewed soon
    first_interval = max(1, int(intervals[0] * easiness_factor))
    next_revision = studied_date + timedelta(days=first_interval)
    
    return next_revision

def calculate_memory_retention(studied_date: datetime, confidence: int, days_elapsed: int = None):
    """
    Calculate memory retention using Ebbinghaus Forgetting Curve
    Formula: R = e^(-t/S)
    Where:
    - R = Retention (0 to 1, converted to percentage)
    - t = Time elapsed since learning (days)
    - S = Memory strength (influenced by confidence and other factors)
    
    Scientific basis: Hermann Ebbinghaus (1885)
    """
    if days_elapsed is None:
        # Remove timezone info for calculation
        if studied_date.tzinfo:
            studied_date = studied_date.replace(tzinfo=None)
        days_elapsed = (datetime.utcnow() - studied_date).days
    
    # Memory strength calculation
    # Higher confidence = stronger initial memory = slower decay
    # Base strength: 2 days (average for new information)
    # Confidence modifier: 1-5 scales strength from 1x to 4x
    base_strength = 2.0
    confidence_multiplier = 1.0 + (confidence - 1) * 0.75  # 1.0 to 4.0
    memory_strength = base_strength * confidence_multiplier
    
    # Ebbinghaus formula: R = e^(-t/S)
    # This gives retention as a decimal (0 to 1)
    retention_decimal = math.exp(-days_elapsed / memory_strength)
    
    # Convert to percentage (0 to 100)
    retention_percentage = retention_decimal * 100
    
    # Clamp between 0 and 100
    return max(0, min(100, retention_percentage))


# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/register", response_model=Token)
async def register(user: UserRegister):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_dict = {
        "name": user.name,
        "email": user.email,
        "password": get_password_hash(user.password),
        "createdAt": datetime.utcnow().isoformat()
    }
    
    result = await db.users.insert_one(user_dict)
    user_id = str(result.inserted_id)
    
    # Create token
    access_token = create_access_token(
        data={"sub": user_id},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user_id,
            "name": user.name,
            "email": user.email
        }
    }

@api_router.post("/auth/login", response_model=Token)
async def login(user: UserLogin):
    # Find user
    db_user = await db.users.find_one({"email": user.email})
    if not db_user or not verify_password(user.password, db_user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    user_id = str(db_user["_id"])
    
    # Create token
    access_token = create_access_token(
        data={"sub": user_id},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user_id,
            "name": db_user["name"],
            "email": db_user["email"]
        }
    }

@api_router.get("/auth/me")
async def get_me(user_id: str = Depends(get_current_user)):
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"]
    }


# ==================== SETTINGS ENDPOINTS ====================

@api_router.get("/settings")
async def get_settings(user_id: str = Depends(get_current_user)):
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "customIntervals": user.get("customIntervals", [1, 3, 7, 15, 30, 60]),
        "useCustomIntervals": user.get("useCustomIntervals", False)
    }

@api_router.put("/settings")
async def update_settings(settings: UserSettings, user_id: str = Depends(get_current_user)):
    # Validate custom intervals
    if settings.customIntervals:
        if len(settings.customIntervals) < 2:
            raise HTTPException(status_code=400, detail="Must provide at least 2 intervals")
        if any(interval <= 0 for interval in settings.customIntervals):
            raise HTTPException(status_code=400, detail="All intervals must be positive")
        # Sort intervals in ascending order
        settings.customIntervals.sort()
    
    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {
            "customIntervals": settings.customIntervals,
            "useCustomIntervals": settings.useCustomIntervals
        }}
    )
    
    return {
        "message": "Settings updated successfully",
        "customIntervals": settings.customIntervals,
        "useCustomIntervals": settings.useCustomIntervals
    }


# ==================== SUBJECT ENDPOINTS ====================

@api_router.post("/subjects", response_model=SubjectResponse)
async def create_subject(subject: SubjectCreate, user_id: str = Depends(get_current_user)):
    subject_dict = {
        "userId": user_id,
        "name": subject.name,
        "createdAt": datetime.utcnow().isoformat()
    }
    
    result = await db.subjects.insert_one(subject_dict)
    
    return {
        "id": str(result.inserted_id),
        "name": subject.name,
        "createdAt": subject_dict["createdAt"],
        "topicCount": 0
    }

@api_router.get("/subjects", response_model=List[SubjectResponse])
async def get_subjects(user_id: str = Depends(get_current_user)):
    subjects = await db.subjects.find({"userId": user_id}).to_list(1000)
    
    result = []
    for subject in subjects:
        topic_count = await db.topics.count_documents({"subjectId": str(subject["_id"])})
        result.append({
            "id": str(subject["_id"]),
            "name": subject["name"],
            "createdAt": subject["createdAt"],
            "topicCount": topic_count
        })
    
    return result

@api_router.delete("/subjects/{subject_id}")
async def delete_subject(subject_id: str, user_id: str = Depends(get_current_user)):
    # Delete subject
    result = await db.subjects.delete_one({"_id": ObjectId(subject_id), "userId": user_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Subject not found")
    
    # Delete associated topics
    await db.topics.delete_many({"subjectId": subject_id})
    
    return {"message": "Subject deleted successfully"}


# ==================== TOPIC ENDPOINTS ====================

@api_router.post("/topics", response_model=TopicResponse)
async def create_topic(topic: TopicCreate, user_id: str = Depends(get_current_user)):
    # Verify subject belongs to user
    subject = await db.subjects.find_one({"_id": ObjectId(topic.subjectId), "userId": user_id})
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    
    # Get user's custom intervals
    user_intervals = await get_user_intervals(user_id)
    
    studied_date = datetime.fromisoformat(topic.studiedDate.replace('Z', '+00:00'))
    next_revision = calculate_revision_dates(studied_date, topic.confidenceLevel, user_intervals)
    retention = calculate_memory_retention(studied_date, topic.confidenceLevel)
    
    topic_dict = {
        "userId": user_id,
        "subjectId": topic.subjectId,
        "name": topic.name,
        "studiedDate": topic.studiedDate,
        "confidenceLevel": topic.confidenceLevel,
        "notes": topic.notes or "",
        "nextRevisionDate": next_revision.isoformat(),
        "memoryRetentionScore": retention,
        "parentTopicId": topic.parentTopicId,
        "level": topic.level,
        "attachments": topic.attachments or [],
        "revisionPattern": user_intervals,  # Store which pattern was used
        "createdAt": datetime.utcnow().isoformat()
    }
    
    result = await db.topics.insert_one(topic_dict)
    
    return {
        "id": str(result.inserted_id),
        "subjectId": topic.subjectId,
        "name": topic.name,
        "studiedDate": topic.studiedDate,
        "confidenceLevel": topic.confidenceLevel,
        "notes": topic.notes or "",
        "nextRevisionDate": next_revision.isoformat(),
        "memoryRetentionScore": retention,
        "parentTopicId": topic.parentTopicId,
        "level": topic.level,
        "subjectName": subject["name"],
        "attachments": topic.attachments or []
    }

@api_router.get("/topics", response_model=List[TopicResponse])
async def get_topics(subject_id: Optional[str] = None, user_id: str = Depends(get_current_user)):
    query = {"userId": user_id}
    if subject_id:
        query["subjectId"] = subject_id
    
    topics = await db.topics.find(query).to_list(1000)
    
    result = []
    for topic in topics:
        subject = await db.subjects.find_one({"_id": ObjectId(topic["subjectId"])})
        
        # Add default revision pattern if not present
        revision_pattern = topic.get("revisionPattern")
        logger.info(f"Topic {topic.get('name')}: has revisionPattern in DB: {revision_pattern is not None}")
        
        if not revision_pattern:
            # Get user's intervals or default
            user_intervals = await get_user_intervals(user_id)
            revision_pattern = user_intervals
            logger.info(f"Using default/user intervals: {revision_pattern}")
        
        result.append({
            "id": str(topic["_id"]),
            "subjectId": topic["subjectId"],
            "name": topic["name"],
            "studiedDate": topic["studiedDate"],
            "confidenceLevel": topic["confidenceLevel"],
            "notes": topic.get("notes", ""),
            "nextRevisionDate": topic["nextRevisionDate"],
            "memoryRetentionScore": topic["memoryRetentionScore"],
            "parentTopicId": topic.get("parentTopicId"),
            "level": topic.get("level", 0),
            "subjectName": subject["name"] if subject else "Unknown",
            "attachments": topic.get("attachments", []),
            "revisionPattern": revision_pattern
        })
    
    return result

@api_router.put("/topics/{topic_id}/revise")
async def revise_topic(topic_id: str, confidence: int, user_id: str = Depends(get_current_user)):
    topic = await db.topics.find_one({"_id": ObjectId(topic_id), "userId": user_id})
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    
    now = datetime.utcnow()
    next_revision = calculate_revision_dates(now, confidence)
    retention = calculate_memory_retention(now, confidence)
    
    await db.topics.update_one(
        {"_id": ObjectId(topic_id)},
        {"$set": {
            "studiedDate": now.isoformat(),
            "confidenceLevel": confidence,
            "nextRevisionDate": next_revision.isoformat(),
            "memoryRetentionScore": retention
        }}
    )
    
    return {"message": "Topic revised successfully"}

@api_router.delete("/topics/{topic_id}")
async def delete_topic(topic_id: str, user_id: str = Depends(get_current_user)):
    result = await db.topics.delete_one({"_id": ObjectId(topic_id), "userId": user_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Topic not found")
    
    return {"message": "Topic deleted successfully"}


# ==================== DASHBOARD ENDPOINT ====================

@api_router.get("/dashboard", response_model=DashboardStats)
async def get_dashboard(user_id: str = Depends(get_current_user)):
    # Get counts
    total_subjects = await db.subjects.count_documents({"userId": user_id})
    total_topics = await db.topics.count_documents({"userId": user_id})
    
    # Get pending revisions today
    now = datetime.utcnow()
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    today_end = now.replace(hour=23, minute=59, second=59, microsecond=999999)
    
    topics = await db.topics.find({"userId": user_id}).to_list(1000)
    
    pending_today = 0
    total_retention = 0
    
    for topic in topics:
        # Parse revision date and compare
        revision_datetime = datetime.fromisoformat(topic["nextRevisionDate"].replace('Z', '+00:00'))
        if revision_datetime.tzinfo:
            revision_datetime = revision_datetime.replace(tzinfo=None)
        
        # Count as due today only if the revision date is on or before today's end
        if revision_datetime < now:
            pending_today += 1
        
        total_retention += topic.get("memoryRetentionScore", 0)
    
    avg_retention = total_retention / len(topics) if topics else 0
    
    # Get recent topics
    recent_topics = await db.topics.find({"userId": user_id}).sort("createdAt", -1).limit(5).to_list(5)
    
    recent_list = []
    for topic in recent_topics:
        subject = await db.subjects.find_one({"_id": ObjectId(topic["subjectId"])})
        recent_list.append({
            "id": str(topic["_id"]),
            "subjectId": topic["subjectId"],
            "name": topic["name"],
            "studiedDate": topic["studiedDate"],
            "confidenceLevel": topic["confidenceLevel"],
            "notes": topic.get("notes", ""),
            "nextRevisionDate": topic["nextRevisionDate"],
            "memoryRetentionScore": topic["memoryRetentionScore"],
            "parentTopicId": topic.get("parentTopicId"),
            "level": topic.get("level", 0),
            "subjectName": subject["name"] if subject else "Unknown",
            "attachments": topic.get("attachments", [])
        })
    
    return {
        "totalSubjects": total_subjects,
        "totalTopics": total_topics,
        "pendingRevisionsToday": pending_today,
        "averageRetention": round(avg_retention, 2),
        "recentTopics": recent_list
    }


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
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
