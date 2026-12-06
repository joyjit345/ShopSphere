
import {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react';

import API from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // VERIFY SAVED TOKEN WHEN APP LOADS
  useEffect(() => {
    const verifyUser = async () => {
      const savedToken = localStorage.getItem('shopsphere_token');

      if (!savedToken) {
        setCheckingAuth(false);
        return;
      }

      try {
        const response = await API.get('/auth/profile');

        setToken(savedToken);
        setUser(response.data.user);

        localStorage.setItem(
          'shopsphere_user',
          JSON.stringify(response.data.user)
        );

      } catch (error) {
        console.log('Session expired. Please login again.');

        localStorage.removeItem('shopsphere_token');
        localStorage.removeItem('shopsphere_user');

        setToken(null);
        setUser(null);

      } finally {
        setCheckingAuth(false);
      }
    };

    verifyUser();
  }, []);

  // REGISTER USER
  const register = async (formData) => {
    try {
      setLoading(true);

      const response = await API.post('/auth/register', formData);

      const { token, user } = response.data;

      localStorage.setItem('shopsphere_token', token);
      localStorage.setItem('shopsphere_user', JSON.stringify(user));

      setToken(token);
      setUser(user);

      return { success: true };

    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || 'Registration failed',
      };

    } finally {
      setLoading(false);
    }
  };

  // LOGIN USER
  const login = async (formData) => {
    try {
      setLoading(true);

      const response = await API.post('/auth/login', formData);

      const { token, user } = response.data;

      localStorage.setItem('shopsphere_token', token);
      localStorage.setItem('shopsphere_user', JSON.stringify(user));

      setToken(token);
      setUser(user);

      return { success: true };

    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };

    } finally {
      setLoading(false);
    }
  };

  // UPDATE USER IN GLOBAL AUTH STATE
  const updateUser = (updatedData) => {
    setUser((previousUser) => {
      if (!previousUser) return previousUser;

      const updatedUser = {
        ...previousUser,
        ...updatedData
      };

      localStorage.setItem(
        'shopsphere_user',
        JSON.stringify(updatedUser)
      );

      return updatedUser;
    });
  };

  // LOGOUT USER
  const logout = () => {
    localStorage.removeItem('shopsphere_token');
    localStorage.removeItem('shopsphere_user');

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        checkingAuth,
        register,
        login,
        logout,
        updateUser,
        isAuthenticated: Boolean(token && user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// CUSTOM AUTH HOOK
export function useAuth() {
  return useContext(AuthContext);
}
