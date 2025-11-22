from pydantic import BaseModel, EmailStr, model_validator
from typing import Optional
from datetime import datetime

# ========== AUTH SCHEMAS ==========

class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: Optional[str] = "Developer"  # Developer or Business
    remember_me: Optional[bool] = False

class RegisterRequest(BaseModel):
    full_name: str
    email: Optional[EmailStr] = None
    mobile: Optional[str] = None
    password: str
    confirm_password: str
    mode: Optional[str] = "email"  # email or mobile

    @model_validator(mode='after')
    def validate_registration(self):
        # Validate password match
        if self.password != self.confirm_password:
            raise ValueError('Passwords do not match')
        
        # Validate email or mobile based on mode
        if self.mode == 'email' and not self.email:
            raise ValueError('Email is required when mode is email')
        if self.mode == 'mobile' and not self.mobile:
            raise ValueError('Mobile is required when mode is mobile')
        if not self.email and not self.mobile:
            raise ValueError('Either email or mobile must be provided')
        
        return self

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    new_password: str
    confirm_password: str

    @model_validator(mode='after')
    def validate_password_reset(self):
        if self.new_password != self.confirm_password:
            raise ValueError('Passwords do not match')
        return self

class SocialLoginRequest(BaseModel):
    provider: str  # "google" or "microsoft"
    email: EmailStr
    full_name: Optional[str] = None
    provider_id: Optional[str] = None  # OAuth provider user ID
    role: Optional[str] = "Developer"
    remember_me: Optional[bool] = False

# ========== USER SCHEMAS ==========

class UserResponse(BaseModel):
    id: int
    full_name: str
    email: Optional[str]
    mobile: Optional[str]
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class LoginRecordResponse(BaseModel):
    id: int
    user_id: int
    email: str
    role: str
    login_time: datetime

    class Config:
        from_attributes = True

# ========== ROBOT SCHEMAS ==========

class RobotStatusResponse(BaseModel):
    id: int
    user_id: int
    current_location: str
    robot_mode: str
    battery_level: int
    wifi_strength: int
    is_connected: bool
    updated_at: datetime

    class Config:
        from_attributes = True

class RobotTaskRequest(BaseModel):
    task_name: str
    counter_name: str

class RobotTaskResponse(BaseModel):
    id: int
    user_id: int
    task_name: str
    counter_name: str
    status: str
    created_at: datetime
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True

class ManualModeCommandRequest(BaseModel):
    counter_name: str
    action: Optional[str] = "go"  # go, emergency_stop, return_to_dock
    joystick_x: Optional[float] = None
    joystick_y: Optional[float] = None
    arrow_direction: Optional[str] = None  # up, down, left, right

# ========== RESPONSE SCHEMAS ==========

class StandardResponse(BaseModel):
    status: str
    message: str
    data: Optional[dict] = None

