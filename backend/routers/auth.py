from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import User, LoginRecord
from schemas import (
    LoginRequest, RegisterRequest, ForgotPasswordRequest, 
    ResetPasswordRequest, SocialLoginRequest, StandardResponse, UserResponse, LoginRecordResponse
)
import bcrypt
from datetime import datetime

router = APIRouter()

def hash_password(password: str) -> str:
    """Hash a password using bcrypt"""
    # Convert password to bytes
    if isinstance(password, str):
        password_bytes = password.encode('utf-8')
    else:
        password_bytes = password
    
    # Truncate to 72 bytes (bcrypt limitation)
    if len(password_bytes) > 72:
        password_bytes = password_bytes[:72]
    
    # Generate salt and hash
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password_bytes, salt)
    return hashed.decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash"""
    try:
        # Convert to bytes
        if isinstance(plain_password, str):
            password_bytes = plain_password.encode('utf-8')
        else:
            password_bytes = plain_password
        
        # Truncate to 72 bytes to match hashing
        if len(password_bytes) > 72:
            password_bytes = password_bytes[:72]
        
        if isinstance(hashed_password, str):
            hashed_bytes = hashed_password.encode('utf-8')
        else:
            hashed_bytes = hashed_password
        
        # Verify password
        return bcrypt.checkpw(password_bytes, hashed_bytes)
    except Exception:
        return False

@router.post("/register", response_model=StandardResponse)
async def register(request: RegisterRequest, db: Session = Depends(get_db)):
    """
    Register a new user
    
    Request Body:
    {
        "full_name": "John Doe",
        "email": "john@example.com",  // Required if mode is "email"
        "mobile": "+1234567890",      // Required if mode is "mobile"
        "password": "password123",
        "confirm_password": "password123",
        "mode": "email"  // "email" or "mobile"
    }
    """
    try:
        # Check if user already exists
        if request.email:
            existing_user = db.query(User).filter(User.email == request.email).first()
            if existing_user:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="User with this email already exists"
                )
        
        if request.mobile:
            existing_user = db.query(User).filter(User.mobile == request.mobile).first()
            if existing_user:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="User with this mobile number already exists"
                )
        
        # Validate that either email or mobile is provided
        if not request.email and not request.mobile:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Either email or mobile number must be provided"
            )
        
        # Create new user
        new_user = User(
            full_name=request.full_name,
            email=request.email,
            mobile=request.mobile,
            password_hash=hash_password(request.password),
            role="Developer"  # Default role, can be updated later
        )
        
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        
        return {
            "status": "success",
            "message": "User registered successfully",
            "data": {
                "user_id": new_user.id,
                "full_name": new_user.full_name,
                "email": new_user.email,
                "mobile": new_user.mobile,
                "role": new_user.role
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Registration failed: {str(e)}"
        )

@router.post("/login", response_model=StandardResponse)
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    """
    Login user
    
    Request Body:
    {
        "email": "john@example.com",
        "password": "password123",
        "role": "Developer",  // Optional: "Developer" or "Business"
        "remember_me": false  // Optional
    }
    """
    try:
        # Find user by email
        user = db.query(User).filter(User.email == request.email).first()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        
        # Verify password
        if not verify_password(request.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        
        # Check if user is active
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is deactivated"
            )
        
        # Update user role if provided
        if request.role:
            user.role = request.role
            db.commit()
        
        # Create login record
        login_record = LoginRecord(
            user_id=user.id,
            email=user.email or "",
            role=user.role
        )
        db.add(login_record)
        db.commit()
        
        return {
            "status": "success",
            "message": "Login successful",
            "data": {
                "user_id": user.id,
                "full_name": user.full_name,
                "email": user.email,
                "mobile": user.mobile,
                "role": user.role,
                "remember_me": request.remember_me,
                "login_record_id": login_record.id
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Login failed: {str(e)}"
        )

@router.post("/forgot-password", response_model=StandardResponse)
async def forgot_password(request: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """
    Forgot password - Send password reset email (mock implementation)
    
    Request Body:
    {
        "email": "john@example.com"
    }
    """
    try:
        user = db.query(User).filter(User.email == request.email).first()
        
        if not user:
            # Don't reveal if email exists for security
            return {
                "status": "success",
                "message": "If the email exists, a password reset link has been sent",
                "data": {}
            }
        
        # In a real application, you would send an email with a reset token here
        # For now, we'll just return success
        
        return {
            "status": "success",
            "message": "Password reset link has been sent to your email",
            "data": {
                "email": user.email
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process forgot password request: {str(e)}"
        )

@router.post("/reset-password", response_model=StandardResponse)
async def reset_password(request: ResetPasswordRequest, db: Session = Depends(get_db)):
    """
    Reset password
    
    Request Body:
    {
        "email": "john@example.com",
        "new_password": "newpassword123",
        "confirm_password": "newpassword123"
    }
    """
    try:
        user = db.query(User).filter(User.email == request.email).first()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Update password
        user.password_hash = hash_password(request.new_password)
        db.commit()
        db.refresh(user)
        
        return {
            "status": "success",
            "message": "Password reset successfully",
            "data": {
                "user_id": user.id,
                "email": user.email
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Password reset failed: {str(e)}"
        )

@router.post("/social-login", response_model=StandardResponse)
async def social_login(request: SocialLoginRequest, db: Session = Depends(get_db)):
    """
    Social login (Google/Microsoft OAuth)
    
    Request Body:
    {
        "provider": "google",  // "google" or "microsoft"
        "email": "user@gmail.com",
        "full_name": "John Doe",  // Optional
        "provider_id": "123456789",  // Optional: OAuth provider user ID
        "role": "Developer",  // Optional
        "remember_me": false  // Optional
    }
    """
    try:
        # Validate provider
        if request.provider not in ["google", "microsoft"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid provider. Must be 'google' or 'microsoft'"
            )
        
        # Find or create user
        user = db.query(User).filter(User.email == request.email).first()
        
        if not user:
            # Create new user for social login
            # Generate a random password hash (user won't need password for social login)
            random_password = f"social_{request.provider}_{request.provider_id or 'default'}"
            new_user = User(
                full_name=request.full_name or request.email.split("@")[0],
                email=request.email,
                mobile=None,
                password_hash=hash_password(random_password),
                role=request.role or "Developer"
            )
            db.add(new_user)
            db.commit()
            db.refresh(new_user)
            user = new_user
        else:
            # Update user role if provided
            if request.role:
                user.role = request.role
                db.commit()
        
        # Check if user is active
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is deactivated"
            )
        
        # Create login record
        login_record = LoginRecord(
            user_id=user.id,
            email=user.email or "",
            role=user.role
        )
        db.add(login_record)
        db.commit()
        
        return {
            "status": "success",
            "message": f"{request.provider.capitalize()} login successful",
            "data": {
                "user_id": user.id,
                "full_name": user.full_name,
                "email": user.email,
                "mobile": user.mobile,
                "role": user.role,
                "remember_me": request.remember_me,
                "login_record_id": login_record.id,
                "provider": request.provider
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Social login failed: {str(e)}"
        )

