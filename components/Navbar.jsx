'use client';

// Imports
// Next.js imports
import Link from 'next/link';

// Component imports
import AddButton from './AddButton';

// Context imports
import { useAuth } from '@/contexts/AuthContext';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="flex justify-between items-center bg-[#222831] px-8 py-3 mt-4 rounded">
      <Link href={'/'} className="text-[#00ADB5] font-bold">
        NextJS CRUD Demo
      </Link>
      
      {isAuthenticated && (
        <div className="flex items-center gap-4">
          {user && (
            <span className="text-white text-sm">
              Welcome, {user.username}
            </span>
          )}
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
