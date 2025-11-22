// utils/storage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

export const USERS_KEY = "USER_DATA_LIST";

// ✅ Read all stored users
export const readUsers = async () => {
  try {
    const data = await AsyncStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.log("Error reading users:", error);
    return [];
  }
};

// ✅ Save full user list
export const storeUsers = async (users: any[]) => {
  try {
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (error) {
    console.log("Error saving users:", error);
  }
};

// ✅ Add user (used during Sign-Up)
export const addUser = async (email: string, role: string, password: string) => {
  const users = await readUsers();
  users.push({ email, role, password });
  await storeUsers(users);
};

// ✅ Check login
export const loginUser = async (email: string, password: string) => {
  const users = await readUsers();
  return users.find((u: any) => u.email === email && u.password === password);
};