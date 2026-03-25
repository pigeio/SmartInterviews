import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LogOut, ClipboardList } from 'lucide-react';

const Navbar: React.FC = () => {
  const auth = useContext(AuthContext);

  return (
    <nav className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <ClipboardList className="h-8 w-8 text-blue-600 mr-2" />
            <span className="font-bold text-xl text-gray-900">TaskFlow</span>
          </div>
          <div className="flex items-center">
            <span className="text-gray-700 mr-4 font-medium">{auth?.user?.name}</span>
            <button
              onClick={auth?.logout}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <LogOut className="h-4 w-4 mr-1" />
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
