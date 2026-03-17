from fastapi import APIRouter, HTTPException, Depends
from app.models import UserCreate, UserLogin, UserResponse, UserDashboard, Token
from app.database import get_db
from app.auth import hash_password, verify_password, create_access_token, get_current_user_id

router = APIRouter(prefix="/api/users", tags=["users"])


@router.post("/register", response_model=Token)
async def register(user: UserCreate):
    with get_db() as conn:
        existing = conn.execute("SELECT id FROM users WHERE email = ?", (user.email,)).fetchone()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")

        password_hash = hash_password(user.password)
        cursor = conn.execute(
            "INSERT INTO users (name, email, password_hash, phone, location) VALUES (?, ?, ?, ?, ?)",
            (user.name, user.email, password_hash, user.phone, user.location or "Kingston")
        )
        user_id = cursor.lastrowid
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()

        token = create_access_token({"user_id": user_id})
        return Token(
            access_token=token,
            token_type="bearer",
            user=_row_to_user(row)
        )


@router.post("/login", response_model=Token)
async def login(credentials: UserLogin):
    with get_db() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (credentials.email,)).fetchone()
        if not row or not verify_password(credentials.password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")

        token = create_access_token({"user_id": row["id"]})
        return Token(
            access_token=token,
            token_type="bearer",
            user=_row_to_user(row)
        )


@router.get("/me", response_model=UserResponse)
async def get_me(user_id: int = Depends(get_current_user_id)):
    with get_db() as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="User not found")
        return _row_to_user(row)


@router.get("/{user_id}", response_model=UserResponse)
async def get_user(user_id: int):
    with get_db() as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="User not found")
        return _row_to_user(row)


@router.get("/{user_id}/dashboard", response_model=UserDashboard)
async def get_dashboard(user_id: int):
    with get_db() as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="User not found")

        tasks_posted = conn.execute("SELECT COUNT(*) as c FROM tasks WHERE poster_id = ?", (user_id,)).fetchone()["c"]
        tasks_accepted = conn.execute("SELECT COUNT(*) as c FROM tasks WHERE worker_id = ? AND status IN ('accepted', 'in_progress')", (user_id,)).fetchone()["c"]
        tasks_completed = conn.execute("SELECT COUNT(*) as c FROM tasks WHERE worker_id = ? AND status = 'paid'", (user_id,)).fetchone()["c"]
        items_listed = conn.execute("SELECT COUNT(*) as c FROM marketplace_items WHERE seller_id = ?", (user_id,)).fetchone()["c"]
        items_sold = conn.execute("SELECT COUNT(*) as c FROM marketplace_items WHERE seller_id = ? AND status = 'sold'", (user_id,)).fetchone()["c"]

        total_earned = conn.execute(
            "SELECT COALESCE(SUM(net_amount), 0) as total FROM payments WHERE payee_id = ?",
            (user_id,)
        ).fetchone()["total"]

        total_spent = conn.execute(
            "SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE payer_id = ?",
            (user_id,)
        ).fetchone()["total"]

        return UserDashboard(
            user=_row_to_user(row),
            tasks_posted=tasks_posted,
            tasks_accepted=tasks_accepted,
            tasks_completed=tasks_completed,
            items_listed=items_listed,
            items_sold=items_sold,
            total_earned=total_earned,
            total_spent=total_spent
        )


def _row_to_user(row) -> UserResponse:
    return UserResponse(
        id=row["id"],
        name=row["name"],
        email=row["email"],
        phone=row["phone"],
        location=row["location"],
        balance=row["balance"],
        rating=row["rating"],
        total_ratings=row["total_ratings"],
        created_at=str(row["created_at"])
    )
