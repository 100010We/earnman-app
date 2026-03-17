from fastapi import APIRouter, HTTPException, Depends
from typing import Optional
from app.models import ItemCreate, ItemUpdate, ItemResponse, PaymentResponse
from app.database import get_db
from app.auth import get_current_user_id

router = APIRouter(prefix="/api/items", tags=["marketplace"])

MARKETPLACE_COMMISSION = 0.05  # 5% commission on marketplace sales

ITEM_CATEGORIES = [
    "Electronics",
    "Furniture",
    "Clothing",
    "Vehicles",
    "Tools & Equipment",
    "Home & Garden",
    "Sports & Leisure",
    "Books & Media",
    "Phones & Tablets",
    "Other"
]


@router.get("/categories")
async def get_item_categories():
    return {"categories": ITEM_CATEGORIES}


@router.post("/", response_model=ItemResponse)
async def create_item(item: ItemCreate, user_id: int = Depends(get_current_user_id)):
    with get_db() as conn:
        cursor = conn.execute(
            """INSERT INTO marketplace_items (title, description, category, price, condition, image_url, seller_id)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (item.title, item.description, item.category, item.price, item.condition, item.image_url, user_id)
        )
        item_id = cursor.lastrowid
        return _get_item_response(conn, item_id)


@router.get("/", response_model=list[ItemResponse])
async def list_items(
    category: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    condition: Optional[str] = None,
    status: Optional[str] = "available",
    seller_id: Optional[int] = None,
):
    query = """
        SELECT i.*, s.name as seller_name
        FROM marketplace_items i
        LEFT JOIN users s ON i.seller_id = s.id
        WHERE 1=1
    """
    params = []

    if category:
        query += " AND i.category = ?"
        params.append(category)
    if min_price is not None:
        query += " AND i.price >= ?"
        params.append(min_price)
    if max_price is not None:
        query += " AND i.price <= ?"
        params.append(max_price)
    if condition:
        query += " AND i.condition = ?"
        params.append(condition)
    if status:
        query += " AND i.status = ?"
        params.append(status)
    if seller_id is not None:
        query += " AND i.seller_id = ?"
        params.append(seller_id)

    query += " ORDER BY i.created_at DESC"

    with get_db() as conn:
        rows = conn.execute(query, params).fetchall()
        return [_row_to_item(row) for row in rows]


@router.get("/{item_id}", response_model=ItemResponse)
async def get_item(item_id: int):
    with get_db() as conn:
        return _get_item_response(conn, item_id)


@router.put("/{item_id}", response_model=ItemResponse)
async def update_item(item_id: int, item: ItemUpdate, user_id: int = Depends(get_current_user_id)):
    with get_db() as conn:
        existing = conn.execute("SELECT * FROM marketplace_items WHERE id = ?", (item_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Item not found")
        if existing["seller_id"] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        if existing["status"] != "available":
            raise HTTPException(status_code=400, detail="Can only edit available items")

        updates = {}
        if item.title is not None:
            updates["title"] = item.title
        if item.description is not None:
            updates["description"] = item.description
        if item.category is not None:
            updates["category"] = item.category
        if item.price is not None:
            updates["price"] = item.price
        if item.condition is not None:
            updates["condition"] = item.condition
        if item.image_url is not None:
            updates["image_url"] = item.image_url

        if updates:
            set_clause = ", ".join(f"{k} = ?" for k in updates)
            values = list(updates.values()) + [item_id]
            conn.execute(f"UPDATE marketplace_items SET {set_clause} WHERE id = ?", values)

        return _get_item_response(conn, item_id)


@router.delete("/{item_id}")
async def delete_item(item_id: int, user_id: int = Depends(get_current_user_id)):
    with get_db() as conn:
        existing = conn.execute("SELECT * FROM marketplace_items WHERE id = ?", (item_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Item not found")
        if existing["seller_id"] != user_id:
            raise HTTPException(status_code=403, detail="Not authorized")
        if existing["status"] != "available":
            raise HTTPException(status_code=400, detail="Can only delete available items")

        conn.execute("DELETE FROM marketplace_items WHERE id = ?", (item_id,))
        return {"message": "Item deleted"}


@router.post("/{item_id}/purchase", response_model=PaymentResponse)
async def purchase_item(item_id: int, user_id: int = Depends(get_current_user_id)):
    with get_db() as conn:
        item = conn.execute("SELECT * FROM marketplace_items WHERE id = ?", (item_id,)).fetchone()
        if not item:
            raise HTTPException(status_code=404, detail="Item not found")
        if item["status"] != "available":
            raise HTTPException(status_code=400, detail="Item is not available")
        if item["seller_id"] == user_id:
            raise HTTPException(status_code=400, detail="Cannot buy your own item")

        amount = item["price"]
        commission = amount * MARKETPLACE_COMMISSION
        net_amount = amount - commission

        # Create payment record
        cursor = conn.execute(
            """INSERT INTO payments (item_id, payer_id, payee_id, amount, commission, net_amount, payment_type)
               VALUES (?, ?, ?, ?, ?, ?, 'marketplace')""",
            (item_id, user_id, item["seller_id"], amount, commission, net_amount)
        )

        # Update item status
        conn.execute(
            "UPDATE marketplace_items SET status = 'sold', buyer_id = ? WHERE id = ?",
            (user_id, item_id)
        )

        # Update seller balance
        conn.execute("UPDATE users SET balance = balance + ? WHERE id = ?", (net_amount, item["seller_id"]))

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


def _get_item_response(conn, item_id: int) -> ItemResponse:
    row = conn.execute(
        """SELECT i.*, s.name as seller_name
           FROM marketplace_items i
           LEFT JOIN users s ON i.seller_id = s.id
           WHERE i.id = ?""",
        (item_id,)
    ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Item not found")
    return _row_to_item(row)


def _row_to_item(row) -> ItemResponse:
    return ItemResponse(
        id=row["id"],
        title=row["title"],
        description=row["description"],
        category=row["category"],
        price=row["price"],
        condition=row["condition"],
        image_url=row["image_url"],
        seller_id=row["seller_id"],
        seller_name=row["seller_name"],
        buyer_id=row["buyer_id"],
        status=row["status"],
        created_at=str(row["created_at"])
    )
