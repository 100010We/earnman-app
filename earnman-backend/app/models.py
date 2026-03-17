from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


# --- User Schemas ---
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None
    location: Optional[str] = "Kingston"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str] = None
    location: str
    balance: float
    rating: float
    total_ratings: int
    created_at: str


class UserDashboard(BaseModel):
    user: UserResponse
    tasks_posted: int
    tasks_accepted: int
    tasks_completed: int
    items_listed: int
    items_sold: int
    total_earned: float
    total_spent: float


# --- Task Schemas ---
class TaskCreate(BaseModel):
    title: str
    description: str
    category: str
    location: str
    budget: float


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    location: Optional[str] = None
    budget: Optional[float] = None


class TaskResponse(BaseModel):
    id: int
    title: str
    description: str
    category: str
    location: str
    budget: float
    commission_rate: float
    status: str
    poster_id: int
    poster_name: Optional[str] = None
    worker_id: Optional[int] = None
    worker_name: Optional[str] = None
    created_at: str
    completed_at: Optional[str] = None


# --- Marketplace Item Schemas ---
class ItemCreate(BaseModel):
    title: str
    description: str
    category: str
    price: float
    condition: Optional[str] = "Good"
    image_url: Optional[str] = None


class ItemUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    condition: Optional[str] = None
    image_url: Optional[str] = None


class ItemResponse(BaseModel):
    id: int
    title: str
    description: str
    category: str
    price: float
    condition: str
    image_url: Optional[str] = None
    seller_id: int
    seller_name: Optional[str] = None
    buyer_id: Optional[int] = None
    status: str
    created_at: str


# --- Payment Schemas ---
class PaymentResponse(BaseModel):
    id: int
    task_id: Optional[int] = None
    item_id: Optional[int] = None
    payer_id: int
    payee_id: int
    amount: float
    commission: float
    net_amount: float
    payment_type: str
    status: str
    created_at: str


# --- Auth ---
class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse
