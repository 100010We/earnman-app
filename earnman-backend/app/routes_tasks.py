from fastapi import APIRouter, HTTPException, Depends, Query
from typing import Optional
from app.models import TaskCreate, TaskUpdate, TaskResponse, PaymentResponse
from app.database import get_db
from app.auth import get_current_user_id

router = APIRouter(prefix="/api/tasks", tags=["tasks"])

COMMISSION_RATE = 0.10  # 10% platform commission

TASK_CATEGORIES = [
    "Fix & Repair",
    "Installation",
    "Cleaning",
    "Errands",
    "Moving & Delivery",
    "Tech Support",
    "Gardening",
    "Painting",
    "Plumbing",
    "Electrical",
    "Other"
]


@router.get("/categories")
async def get_categories():
    return {"categories": TASK_CATEGORIES}


@router.post("/", response_model=TaskResponse)
async def create_task(task: TaskCreate, user_id: int = Depends(get_current_user_id)):
    with get_db() as conn:
        cursor = conn.execute(
            """INSERT INTO tasks (title, description, category, location, budget, commission_rate, poster_id)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (task.title, task.description, task.category, task.location, task.budget, COMMISSION_RATE, user_id)
        )
        task_id = cursor.lastrowid
        return _get_task_response(conn, task_id)


@router.get("/", response_model=list[TaskResponse])
async def list_tasks(
    category: Optional[str] = None,
    location: Optional[str] = None,
    min_budget: Optional[float] = None,
    max_budget: Optional[float] = None,
    status: Optional[str] = "open",
    poster_id: Optional[int] = None,
    worker_id: Optional[int] = None,
):
    query = """
        SELECT t.*, 
               p.name as poster_name, 
               w.name as worker_name
        FROM tasks t
        LEFT JOIN users p ON t.poster_id = p.id
        LEFT JOIN users w ON t.worker_id = w.id
        WHERE 1=1
    """
    params = []

    if category:
        query += " AND t.category = ?"
        params.append(category)
    if location:
        query += " AND t.location LIKE ?"
        params.append(f"%{location}%")
    if min_budget is not None:
        query += " AND t.budget >= ?"
        params.append(min_budget)
    if max_budget is not None:
        query += " AND t.budget <= ?"
        params.append(max_budget)
    if status:
        query += " AND t.status = ?"
        params.append(status)
    if poster_id is not None:
        query += " AND t.poster_id = ?"
        params.append(poster_id)
    if worker_id is not None:
        query += " AND t.worker_id = ?"
        params.append(worker_id)

    query += " ORDER BY t.created_at DESC"

    with get_db() as conn:
        rows = conn.execute(query, params).fetchall()
        return [_row_to_task(row) for row in rows]


@router.get("/{task_id}", response_model=TaskResponse)
async def get_task(task_id: int):
    with get_db() as conn:
        return _get_task_response(conn, task_id)


@router.put("/{task_id}", response_model=TaskResponse)
async def update_task(task_id: int, task: TaskUpdate, user_id: int = Depends(get_current_user_id)):
    with get_db() as conn:
        existing = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Task not found")
        if existing["poster_id"] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        if existing["status"] != "open":
            raise HTTPException(status_code=400, detail="Can only edit open tasks")

        updates = {}
        if task.title is not None:
            updates["title"] = task.title
        if task.description is not None:
            updates["description"] = task.description
        if task.category is not None:
            updates["category"] = task.category
        if task.location is not None:
            updates["location"] = task.location
        if task.budget is not None:
            updates["budget"] = task.budget

        if updates:
            set_clause = ", ".join(f"{k} = ?" for k in updates)
            values = list(updates.values()) + [task_id]
            conn.execute(f"UPDATE tasks SET {set_clause} WHERE id = ?", values)

        return _get_task_response(conn, task_id)


@router.delete("/{task_id}")
async def delete_task(task_id: int, user_id: int = Depends(get_current_user_id)):
    with get_db() as conn:
        existing = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Task not found")
        if existing["poster_id"] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        if existing["status"] not in ("open",):
            raise HTTPException(status_code=400, detail="Can only delete open tasks")

        conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
        return {"message": "Task deleted"}


@router.post("/{task_id}/accept", response_model=TaskResponse)
async def accept_task(task_id: int, user_id: int = Depends(get_current_user_id)):
    with get_db() as conn:
        task = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        if task["status"] != "open":
            raise HTTPException(status_code=400, detail="Task is not available")
        if task["poster_id"] == user_id:
            raise HTTPException(status_code=400, detail="Cannot accept your own task")

        conn.execute(
            "UPDATE tasks SET status = 'accepted', worker_id = ? WHERE id = ?",
            (user_id, task_id)
        )
        return _get_task_response(conn, task_id)


@router.post("/{task_id}/start", response_model=TaskResponse)
async def start_task(task_id: int, user_id: int = Depends(get_current_user_id)):
    with get_db() as conn:
        task = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        if task["worker_id"] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        if task["status"] != "accepted":
            raise HTTPException(status_code=400, detail="Task must be accepted first")

        conn.execute("UPDATE tasks SET status = 'in_progress' WHERE id = ?", (task_id,))
        return _get_task_response(conn, task_id)


@router.post("/{task_id}/complete", response_model=TaskResponse)
async def complete_task(task_id: int, user_id: int = Depends(get_current_user_id)):
    with get_db() as conn:
        task = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        if task["worker_id"] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        if task["status"] not in ("accepted", "in_progress"):
            raise HTTPException(status_code=400, detail="Task must be in progress")

        conn.execute(
            "UPDATE tasks SET status = 'completed', completed_at = CURRENT_TIMESTAMP WHERE id = ?",
            (task_id,)
        )
        return _get_task_response(conn, task_id)


@router.post("/{task_id}/pay", response_model=PaymentResponse)
async def pay_for_task(task_id: int, user_id: int = Depends(get_current_user_id)):
    with get_db() as conn:
        task = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        if task["poster_id"] != user_id:
            raise HTTPException(status_code=403, detail="Only the task poster can pay")
        if task["status"] != "completed":
            raise HTTPException(status_code=400, detail="Task must be completed before payment")

        amount = task["budget"]
        commission = amount * task["commission_rate"]
        net_amount = amount - commission

        # Create payment record
        cursor = conn.execute(
            """INSERT INTO payments (task_id, payer_id, payee_id, amount, commission, net_amount, payment_type)
               VALUES (?, ?, ?, ?, ?, ?, 'task')""",
            (task_id, user_id, task["worker_id"], amount, commission, net_amount)
        )

        # Update task status
        conn.execute("UPDATE tasks SET status = 'paid' WHERE id = ?", (task_id,))

        # Update worker balance
        conn.execute("UPDATE users SET balance = balance + ? WHERE id = ?", (net_amount, task["worker_id"]))

        payment = conn.execute("SELECT * FROM payments WHERE id = ?", (cursor.lastrowid,)).fetchone()
        return PaymentResponse(
            id=payment["id"],
            task_id=payment["task_id"],
            item_id=payment["item_id"],
            payer_id=payment["payer_id"],
            payee_id=payment["payee_id"],
            amount=payment["amount"],
            commission=payment["commission"],
            net_amount=payment["net_amount"],
            payment_type=payment["payment_type"],
            status=payment["status"],
            created_at=str(payment["created_at"])
        )


def _get_task_response(conn, task_id: int) -> TaskResponse:
    row = conn.execute(
        """SELECT t.*, p.name as poster_name, w.name as worker_name
           FROM tasks t
           LEFT JOIN users p ON t.poster_id = p.id
           LEFT JOIN users w ON t.worker_id = w.id
           WHERE t.id = ?""",
        (task_id,)
    ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Task not found")
    return _row_to_task(row)


def _row_to_task(row) -> TaskResponse:
    return TaskResponse(
        id=row["id"],
        title=row["title"],
        description=row["description"],
        category=row["category"],
        location=row["location"],
        budget=row["budget"],
        commission_rate=row["commission_rate"],
        status=row["status"],
        poster_id=row["poster_id"],
        poster_name=row["poster_name"],
        worker_id=row["worker_id"],
        worker_name=row["worker_name"] if row["worker_id"] else None,
        created_at=str(row["created_at"]),
        completed_at=str(row["completed_at"]) if row["completed_at"] else None
    )
