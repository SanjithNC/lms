import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useLibraryState } from "./LibraryContext";

interface User {
    role: string;
    studentId?: string;
}

interface AuthContextType {
    user: User | null;
    login: (user: string, pass: string) => boolean;
    studentLogin: (user: string, pass: string) => boolean;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const library = useLibraryState();

    useEffect(() => {
        // Rehydrate
        const stored = localStorage.getItem("lms_auth_user");
        if (stored) {
            setUser(JSON.parse(stored));
        }
    }, []);

    const login = (u: string, p: string) => {
        if (u === "admin" && p === "password") {
            const userData = { role: "admin" };
            setUser(userData);
            localStorage.setItem("lms_auth_user", JSON.stringify(userData));
            return true;
        }
        return false;
    };

    const studentLogin = (u: string, p: string) => {
        // Find student by username
        const student = library.getAllStudents().find(s => s.username === u);
        if (student && student.password === p && student.isRegistered) {
            const userData = { role: "student", studentId: student.id, name: student.name };
            setUser(userData);
            localStorage.setItem("lms_auth_user", JSON.stringify(userData));
            return true;
        }
        return false;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("lms_auth_user");
    };

    return (
        <AuthContext.Provider value={{ user, login, studentLogin, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
