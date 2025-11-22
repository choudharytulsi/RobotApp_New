from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import RobotStatus, RobotTask, User
from schemas import (
    StandardResponse, RobotStatusResponse, RobotTaskRequest, 
    RobotTaskResponse, ManualModeCommandRequest
)
from typing import List
from datetime import datetime

router = APIRouter()

@router.get("/status/{user_id}", response_model=StandardResponse)
async def get_robot_status(user_id: int, db: Session = Depends(get_db)):
    """
    Get robot status for a user
    """
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Get or create robot status
    robot_status = db.query(RobotStatus).filter(RobotStatus.user_id == user_id).first()
    
    if not robot_status:
        # Create default robot status
        robot_status = RobotStatus(
            user_id=user_id,
            current_location="Counter 1",
            robot_mode="Manual Mode",
            battery_level=78,
            wifi_strength=4,
            is_connected=True
        )
        db.add(robot_status)
        db.commit()
        db.refresh(robot_status)
    
    return {
        "status": "success",
        "message": "Robot status retrieved successfully",
        "data": {
            "id": robot_status.id,
            "user_id": robot_status.user_id,
            "current_location": robot_status.current_location,
            "robot_mode": robot_status.robot_mode,
            "battery_level": robot_status.battery_level,
            "wifi_strength": robot_status.wifi_strength,
            "is_connected": robot_status.is_connected,
            "updated_at": robot_status.updated_at.isoformat() if robot_status.updated_at else None
        }
    }

@router.put("/status/{user_id}", response_model=StandardResponse)
async def update_robot_status(
    user_id: int,
    status_data: dict,
    db: Session = Depends(get_db)
):
    """
    Update robot status
    
    Request Body:
    {
        "current_location": "Counter 1",
        "robot_mode": "Manual Mode",
        "battery_level": 78,
        "wifi_strength": 4,
        "is_connected": true
    }
    """
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    robot_status = db.query(RobotStatus).filter(RobotStatus.user_id == user_id).first()
    
    if not robot_status:
        robot_status = RobotStatus(user_id=user_id)
        db.add(robot_status)
    
    # Update fields
    if "current_location" in status_data:
        robot_status.current_location = status_data["current_location"]
    if "robot_mode" in status_data:
        robot_status.robot_mode = status_data["robot_mode"]
    if "battery_level" in status_data:
        robot_status.battery_level = status_data["battery_level"]
    if "wifi_strength" in status_data:
        robot_status.wifi_strength = status_data["wifi_strength"]
    if "is_connected" in status_data:
        robot_status.is_connected = status_data["is_connected"]
    
    db.commit()
    db.refresh(robot_status)
    
    return {
        "status": "success",
        "message": "Robot status updated successfully",
        "data": {
            "id": robot_status.id,
            "user_id": robot_status.user_id,
            "current_location": robot_status.current_location,
            "robot_mode": robot_status.robot_mode,
            "battery_level": robot_status.battery_level,
            "wifi_strength": robot_status.wifi_strength,
            "is_connected": robot_status.is_connected
        }
    }

@router.get("/tasks/{user_id}", response_model=StandardResponse)
async def get_robot_tasks(user_id: int, db: Session = Depends(get_db)):
    """
    Get all tasks for a user
    """
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    tasks = db.query(RobotTask).filter(RobotTask.user_id == user_id).all()
    
    return {
        "status": "success",
        "message": "Tasks retrieved successfully",
        "data": {
            "tasks": [
                {
                    "id": task.id,
                    "task_name": task.task_name,
                    "counter_name": task.counter_name,
                    "status": task.status,
                    "created_at": task.created_at.isoformat() if task.created_at else None,
                    "completed_at": task.completed_at.isoformat() if task.completed_at else None
                }
                for task in tasks
            ],
            "total": len(tasks)
        }
    }

@router.post("/tasks/{user_id}", response_model=StandardResponse)
async def create_robot_task(
    user_id: int,
    task: RobotTaskRequest,
    db: Session = Depends(get_db)
):
    """
    Create a new robot task
    
    Request Body:
    {
        "task_name": "Navigate to Counter 1",
        "counter_name": "Counter 1"
    }
    """
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    new_task = RobotTask(
        user_id=user_id,
        task_name=task.task_name,
        counter_name=task.counter_name,
        status="pending"
    )
    
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    
    return {
        "status": "success",
        "message": "Task created successfully",
        "data": {
            "id": new_task.id,
            "task_name": new_task.task_name,
            "counter_name": new_task.counter_name,
            "status": new_task.status,
            "created_at": new_task.created_at.isoformat() if new_task.created_at else None
        }
    }

@router.post("/manual-mode/{user_id}", response_model=StandardResponse)
async def manual_mode_command(
    user_id: int,
    command: ManualModeCommandRequest,
    db: Session = Depends(get_db)
):
    """
    Send manual mode command to robot
    
    Request Body:
    {
        "counter_name": "Counter 1",
        "action": "go",  // "go", "emergency_stop", "return_to_dock"
        "joystick_x": 0.5,  // Optional: -1.0 to 1.0
        "joystick_y": 0.3,  // Optional: -1.0 to 1.0
        "arrow_direction": "up"  // Optional: "up", "down", "left", "right"
    }
    """
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Update robot status based on command
    robot_status = db.query(RobotStatus).filter(RobotStatus.user_id == user_id).first()
    
    if not robot_status:
        robot_status = RobotStatus(user_id=user_id)
        db.add(robot_status)
    
    # Handle different actions
    if command.action == "go":
        robot_status.current_location = command.counter_name
        # Create a task for this navigation
        task = RobotTask(
            user_id=user_id,
            task_name=f"Navigate to {command.counter_name}",
            counter_name=command.counter_name,
            status="in_progress"
        )
        db.add(task)
    elif command.action == "emergency_stop":
        robot_status.is_connected = False
    elif command.action == "return_to_dock":
        robot_status.current_location = "Docking Station"
        robot_status.robot_mode = "Automatic Mode"
    
    db.commit()
    db.refresh(robot_status)
    
    return {
        "status": "success",
        "message": f"Command '{command.action}' executed successfully",
        "data": {
            "action": command.action,
            "counter_name": command.counter_name,
            "joystick_x": command.joystick_x,
            "joystick_y": command.joystick_y,
            "arrow_direction": command.arrow_direction,
            "current_location": robot_status.current_location,
            "robot_mode": robot_status.robot_mode,
            "is_connected": robot_status.is_connected
        }
    }

@router.get("/dashboard/{user_id}", response_model=StandardResponse)
async def get_dashboard_data(user_id: int, db: Session = Depends(get_db)):
    """
    Get dashboard data for a user (combines status, tasks, etc.)
    """
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Get robot status
    robot_status = db.query(RobotStatus).filter(RobotStatus.user_id == user_id).first()
    if not robot_status:
        robot_status = RobotStatus(
            user_id=user_id,
            current_location="Counter 1",
            robot_mode="Manual Mode",
            battery_level=78,
            wifi_strength=4,
            is_connected=True
        )
        db.add(robot_status)
        db.commit()
        db.refresh(robot_status)
    
    # Get tasks
    tasks = db.query(RobotTask)\
        .filter(RobotTask.user_id == user_id)\
        .order_by(RobotTask.created_at.desc())\
        .limit(10)\
        .all()
    
    return {
        "status": "success",
        "message": "Dashboard data retrieved successfully",
        "data": {
            "user": {
                "id": user.id,
                "full_name": user.full_name,
                "email": user.email,
                "role": user.role
            },
            "robot_status": {
                "current_location": robot_status.current_location,
                "robot_mode": robot_status.robot_mode,
                "battery_level": robot_status.battery_level,
                "wifi_strength": robot_status.wifi_strength,
                "is_connected": robot_status.is_connected
            },
            "tasks": [
                {
                    "id": task.id,
                    "task_name": task.task_name,
                    "counter_name": task.counter_name,
                    "status": task.status,
                    "created_at": task.created_at.isoformat() if task.created_at else None
                }
                for task in tasks
            ]
        }
    }

