import React from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  LayoutDashboard,
  ArrowDownCircle,
  ArrowUpCircle,
  History,
  CreditCard,
  LogOut,
  User,
} from "lucide-react";

const Navbar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-md border-b">
      <div className="container mx-auto px-6">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/dashboard" className="text-xl font-bold text-blue-600">
            FinBank
          </Link>

          {/* Menu */}
          <div className="flex items-center space-x-6">
            <Link
              to="/dashboard"
              className="flex items-center gap-1 text-gray-600 hover:text-blue-600"
            >
              <LayoutDashboard size={18} />
              Dashboard
            </Link>

            <Link
              to="/cards"
              className="flex items-center gap-1 text-gray-600 hover:text-blue-600"
            >
              <CreditCard size={18} />
              Cards
            </Link>

            <Link
              to="/deposit"
              className="flex items-center gap-1 text-gray-600 hover:text-blue-600"
            >
              <ArrowDownCircle size={18} />
              Deposit
            </Link>

            <Link
              to="/withdraw"
              className="flex items-center gap-1 text-gray-600 hover:text-blue-600"
            >
              <ArrowUpCircle size={18} />
              Withdraw
            </Link>

            <Link
              to="/transactions"
              className="flex items-center gap-1 text-gray-600 hover:text-blue-600"
            >
              <History size={18} />
              History
            </Link>

            {/* User */}
            <div className="flex items-center gap-2 text-gray-600">
              <User size={18} />
              <span className="text-sm">{user.name || "User"}</span>
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
