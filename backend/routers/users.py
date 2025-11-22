from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import User, LoginRecord
from schemas import StandardResponse, UserResponse, LoginRecordResponse
from typing import List

router = APIRouter()

@router.get("/{user_id}", response_model=StandardResponse)
async def get_user(user_id: int, db: Session = Depends(get_db)):
    """
    Get user by ID
    """
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return {
        "status": "success",
        "message": "User retrieved successfully",
        "data": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "mobile": user.mobile,
            "role": user.role,
            "is_active": user.is_active,
            "created_at": user.created_at.isoformat() if user.created_at else None
        }
    }

@router.get("/{user_id}/login-records", response_model=StandardResponse)
async def get_user_login_records(user_id: int, db: Session = Depends(get_db), limit: int = 10):
    """
    Get login records for a user
    """
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    login_records = db.query(LoginRecord)\
        .filter(LoginRecord.user_id == user_id)\
        .order_by(LoginRecord.login_time.desc())\
        .limit(limit)\
        .all()
    
    return {
        "status": "success",
        "message": "Login records retrieved successfully",
        "data": {
            "user_id": user_id,
            "records": [
                {
                    "id": record.id,
                    "email": record.email,
                    "role": record.role,
                    "login_time": record.login_time.isoformat() if record.login_time else None
                }
                for record in login_records
            ]
        }
    }

@router.get("/", response_model=StandardResponse)
async def get_all_users(db: Session = Depends(get_db), skip: int = 0, limit: int = 100):
    """
    Get all users (admin endpoint)
    """
    users = db.query(User).offset(skip).limit(limit).all()
    
    return {
        "status": "success",
        "message": "Users retrieved successfully",
        "data": {
            "users": [
                {
                    "id": user.id,
                    "full_name": user.full_name,
                    "email": user.email,
                    "mobile": user.mobile,
                    "role": user.role,
                    "is_active": user.is_active,
                    "created_at": user.created_at.isoformat() if user.created_at else None
                }
                for user in users
            ],
            "total": len(users)
        }
    }

