// API service for backend communication
const API_BASE_URL = 'http://localhost:8000/api';

export interface LoginResponse {
  status: string;
  message: string;
  data: {
    user_id: number;
    full_name: string;
    email: string;
    mobile: string | null;
    role: string;
    remember_me: boolean;
    login_record_id: number;
  };
}

export interface RegisterResponse {
  status: string;
  message: string;
  data: {
    user_id: number;
    full_name: string;
    email: string | null;
    mobile: string | null;
    role: string;
  };
}

export interface ApiResponse {
  status: string;
  message: string;
  data?: any;
}

export const api = {
  // Authentication
  login: async (
    email: string,
    password: string,
    role: string = 'Developer',
    rememberMe: boolean = false
  ): Promise<LoginResponse> => {
    try {
      console.log('API Call - Login:', `${API_BASE_URL}/auth/login`);
      console.log('Request data:', { email, password: '***', role, remember_me: rememberMe });
      
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          role,
          remember_me: rememberMe,
        }),
      });
      
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      
      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          errorData = { detail: `HTTP error! status: ${response.status}` };
        }
        
        console.error('API Error Response:', errorData);
        
        // Extract error message from various formats
        let errorMessage = `HTTP error! status: ${response.status}`;
        if (errorData.detail) {
          if (typeof errorData.detail === 'string') {
            errorMessage = errorData.detail;
          } else if (Array.isArray(errorData.detail) && errorData.detail.length > 0) {
            errorMessage = errorData.detail[0]?.msg || errorData.detail[0] || errorMessage;
          }
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
        
        console.error('Extracted error message:', errorMessage);
        throw new Error(errorMessage);
      }
      
      const result = await response.json();
      console.log('API Response:', result);
      return result;
    } catch (error: any) {
      console.error('API Login Error:', error);
      // Re-throw with more context
      if (error.message) {
        throw error;
      }
      throw new Error('Network error: Unable to connect to server. Please check if backend is running.');
    }
  },

  register: async (data: {
    full_name: string;
    email?: string;
    mobile?: string;
    password: string;
    confirm_password: string;
    mode: string;
  }): Promise<RegisterResponse> => {
    try {
      console.log('API Call - Register:', `${API_BASE_URL}/auth/register`);
      console.log('Request data:', { ...data, password: '***', confirm_password: '***' });
      
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      
      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          errorData = { detail: `HTTP error! status: ${response.status}` };
        }
        
        console.error('API Error Response:', errorData);
        
        // Extract error message from various formats
        let errorMessage = `HTTP error! status: ${response.status}`;
        if (errorData.detail) {
          if (typeof errorData.detail === 'string') {
            errorMessage = errorData.detail;
          } else if (Array.isArray(errorData.detail) && errorData.detail.length > 0) {
            errorMessage = errorData.detail[0]?.msg || errorData.detail[0] || errorMessage;
          }
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
        
        console.error('Extracted error message:', errorMessage);
        throw new Error(errorMessage);
      }
      
      const result = await response.json();
      console.log('API Response:', result);
      return result;
    } catch (error: any) {
      console.error('API Register Error:', error);
      // Re-throw with more context
      if (error.message) {
        throw error;
      }
      throw new Error('Network error: Unable to connect to server. Please check if backend is running.');
    }
  },

  forgotPassword: async (email: string): Promise<ApiResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });
    return response.json();
  },

  resetPassword: async (
    email: string,
    newPassword: string,
    confirmPassword: string
  ): Promise<ApiResponse> => {
    try {
      console.log('API Call - Reset Password:', `${API_BASE_URL}/auth/reset-password`);
      console.log('Request data:', { email, new_password: '***', confirm_password: '***' });
      
      const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      });
      
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      
      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          errorData = { detail: `HTTP error! status: ${response.status}` };
        }
        
        console.error('API Error Response:', errorData);
        
        // Extract error message from various formats
        let errorMessage = `HTTP error! status: ${response.status}`;
        if (errorData.detail) {
          if (typeof errorData.detail === 'string') {
            errorMessage = errorData.detail;
          } else if (Array.isArray(errorData.detail) && errorData.detail.length > 0) {
            errorMessage = errorData.detail[0]?.msg || errorData.detail[0] || errorMessage;
          }
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
        
        console.error('Extracted error message:', errorMessage);
        throw new Error(errorMessage);
      }
      
      const result = await response.json();
      console.log('API Response:', result);
      return result;
    } catch (error: any) {
      console.error('API Reset Password Error:', error);
      // Re-throw with more context
      if (error.message) {
        throw error;
      }
      throw new Error('Network error: Unable to connect to server. Please check if backend is running.');
    }
  },

  // Dashboard
  getDashboard: async (userId: number): Promise<ApiResponse> => {
    const response = await fetch(`${API_BASE_URL}/robot/dashboard/${userId}`);
    return response.json();
  },

  // Robot Status
  getRobotStatus: async (userId: number): Promise<ApiResponse> => {
    const response = await fetch(`${API_BASE_URL}/robot/status/${userId}`);
    return response.json();
  },

  updateRobotStatus: async (
    userId: number,
    statusData: {
      current_location?: string;
      robot_mode?: string;
      battery_level?: number;
      wifi_strength?: number;
      is_connected?: boolean;
    }
  ): Promise<ApiResponse> => {
    const response = await fetch(`${API_BASE_URL}/robot/status/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(statusData),
    });
    return response.json();
  },

  // Robot Tasks
  getRobotTasks: async (userId: number): Promise<ApiResponse> => {
    const response = await fetch(`${API_BASE_URL}/robot/tasks/${userId}`);
    return response.json();
  },

  createRobotTask: async (
    userId: number,
    taskName: string,
    counterName: string
  ): Promise<ApiResponse> => {
    const response = await fetch(`${API_BASE_URL}/robot/tasks/${userId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        task_name: taskName,
        counter_name: counterName,
      }),
    });
    return response.json();
  },

  // Social Login
  socialLogin: async (data: {
    provider: string;
    email: string;
    full_name?: string;
    provider_id?: string;
    role?: string;
    remember_me?: boolean;
  }): Promise<ApiResponse> => {
    try {
      console.log('API Call - Social Login:', `${API_BASE_URL}/auth/social-login`);
      console.log('Request data:', { ...data, provider_id: data.provider_id ? '***' : undefined });
      
      const response = await fetch(`${API_BASE_URL}/auth/social-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      
      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          errorData = { detail: `HTTP error! status: ${response.status}` };
        }
        
        console.error('API Error Response:', errorData);
        
        // Extract error message from various formats
        let errorMessage = `HTTP error! status: ${response.status}`;
        if (errorData.detail) {
          if (typeof errorData.detail === 'string') {
            errorMessage = errorData.detail;
          } else if (Array.isArray(errorData.detail) && errorData.detail.length > 0) {
            errorMessage = errorData.detail[0]?.msg || errorData.detail[0] || errorMessage;
          }
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
        
        console.error('Extracted error message:', errorMessage);
        throw new Error(errorMessage);
      }
      
      const result = await response.json();
      console.log('API Response:', result);
      return result;
    } catch (error: any) {
      console.error('API Social Login Error:', error);
      // Re-throw with more context
      if (error.message) {
        throw error;
      }
      throw new Error('Network error: Unable to connect to server. Please check if backend is running.');
    }
  },

  // Manual Mode
  manualModeCommand: async (
    userId: number,
    command: {
      counter_name: string;
      action?: string;
      joystick_x?: number;
      joystick_y?: number;
      arrow_direction?: string;
    }
  ): Promise<ApiResponse> => {
    const response = await fetch(`${API_BASE_URL}/robot/manual-mode/${userId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        counter_name: command.counter_name,
        action: command.action || 'go',
        joystick_x: command.joystick_x,
        joystick_y: command.joystick_y,
        arrow_direction: command.arrow_direction,
      }),
    });
    return response.json();
  },
};

