'use client';
import { createContext, useContext, useState } from 'react';
import { useRouter } from 'next/navigation';


type UserContextType = { user: any; setUser: (u: any) => void; logout: () => Promise<void> };

const UserContext = createContext<UserContextType | undefined>(undefined);

export function useUser() {
    const ctx = useContext(UserContext);
    if (!ctx) throw new Error('useUser must be used within UserProvider');
    return ctx;
}

export default function UserProvider({ children, initialUser }: { children: React.ReactNode; initialUser: any; }) {
    const [user, setUser] = useState<any>(initialUser);
    const router = useRouter();
    const logout = async () => {
        try {
            const res = await fetch('/api/logout', { method: 'POST' });
            if (res.ok) {
                setUser(null);
                router.push('/');
            }
        } catch (err) {
            console.error('Logout error', err);
        }
    };
    return (
        <UserContext.Provider value={{ user, setUser, logout }}>
            {children}
        </UserContext.Provider>
    );
}
