import React, { createContext, useContext, useMemo, useState, useEffect } from "react";
import { authApi, apiClient } from "../../components/services/api.jsx";
import { useNotifications } from "../../components/NotificationManager";

const AuthContext = createContext(null);

function normalizeBackendUser(backendUser) {
	if (!backendUser) return backendUser;
	const roleValue = backendUser.role;
	const deptValue = backendUser.department;
	const normalized = { ...backendUser };
	// If backend returns enums/strings, expose nested objects expected by UI
	if (roleValue && typeof roleValue === "string") {
		normalized.role = { name: roleValue };
	}
	if (deptValue && typeof deptValue === "string") {
		normalized.department = { name: deptValue };
	}
	
	// Ensure we have a proper full name
	normalized.fullName = getFullName(backendUser);
	
	return normalized;
}

// Utility function to construct full name safely
function getFullName(user) {
	if (!user) return "Unknown User";
	
	// If user has a name field, use it
	if (user.name && user.name.trim()) {
		return user.name.trim();
	}
	
	// If user has firstName and lastName, construct from them
	if (user.firstName || user.lastName) {
		const firstName = user.firstName || "";
		const lastName = user.lastName || "";
		const fullName = `${firstName} ${lastName}`.trim();
		return fullName || "Unknown User";
	}
	
	// Fallback to username
	if (user.username) {
		return user.username;
	}
	
	return "Unknown User";
}

export function AuthProvider({ children }) {
	const [user, setUser] = useState(null);
	const [token, setToken] = useState(localStorage.getItem("auth_token") || null);
	const [loading, setLoading] = useState(false);
	const [initializing, setInitializing] = useState(true);
	const notifications = useNotifications();

	useEffect(() => {
		async function hydrate() {
			try {
				if (token) {
					// Try backend-based hydration first
					try {
						const data = await authApi.getCurrentUser();
						setUser(normalizeBackendUser(data));
						setInitializing(false);
						return;
					} catch (err) {
						// Fallback to direct API call
						const { data } = await apiClient.get("/api/users/me");
						setUser(normalizeBackendUser(data));
						setInitializing(false);
						return;
					}
				}
				// Fallback: hydrate from localStorage saved by main app (if present)
				const stored = localStorage.getItem("user");
				if (stored) {
					try {
						const parsed = JSON.parse(stored);
						setUser(normalizeBackendUser(parsed));
					} catch (_) {}
				}
			} catch (error) {
				console.log("Hydration failed:", error);
				// Token invalid → clear
				localStorage.removeItem("auth_token");
				setToken(null);
				// Fallback to local user if exists
				const stored = localStorage.getItem("user");
				if (stored) {
					try {
						const parsed = JSON.parse(stored);
						setUser(normalizeBackendUser(parsed));
					} catch (_) {}
				}
			} finally {
				setInitializing(false);
			}
		}
		hydrate();
	}, [token]);

	const login = async (username, password) => {
		setLoading(true);
		try {
			const data = await authApi.login(username, password);
			const jwt = data.token;
			const backendUser = data.user;
			if (jwt) {
				localStorage.setItem("auth_token", jwt);
				setToken(jwt);
			}
			const normalized = normalizeBackendUser(backendUser || data);
			setUser(normalized);
			// Persist for fallback hydration across apps
			localStorage.setItem("user", JSON.stringify(normalized));
			
			// Show success notification
			notifications.showLoginSuccess(normalized.name || username);
			
			return { success: true, user: normalized };
		} catch (error) {
			notifications.showError(error?.response?.data || error.message, "Login Error");
			return { success: false, error: error?.response?.data || error.message };
		} finally {
			setLoading(false);
		}
	};

	const logout = () => {
		// Show logout notification before clearing data
		notifications.showLogoutSuccess();
		
		localStorage.removeItem("auth_token");
		setToken(null);
		setUser(null);
	};

	const value = useMemo(() => ({ user, token, loading, initializing, login, logout }), [user, token, loading, initializing]);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	return useContext(AuthContext);
}


