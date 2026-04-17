import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import {
  Wallet,
  ArrowDownCircle,
  ArrowUpCircle,
  CreditCard,
} from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();
  const [accountData, setAccountData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAccountDetails();
  }, []);

  const fetchAccountDetails = async () => {
    try {
      const response = await api.get("/banking/account");
      setAccountData(response.data);
    } catch (error) {
      toast.error("Failed to fetch account details");

      if (error.response?.status === 401) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!accountData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">No account data found</p>
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100">
        <div className="container mx-auto px-4 py-8">
          {/* HEADER */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800">
              Welcome, {accountData.customerName}
            </h1>
            <p className="text-gray-500">Here's your financial overview</p>
          </div>

          {/* BALANCE CARD */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-xl shadow-lg p-6 mb-8">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm opacity-80">Current Balance</p>
                <h2 className="text-4xl font-bold mt-1">
                  ${Number(accountData.balance || 0).toFixed(2)}
                </h2>

                <p className="mt-4 text-sm opacity-80">
                  Account No: {accountData.accountId}
                </p>
              </div>

              <Wallet size={50} />
            </div>
          </div>

          {/* ACCOUNT DETAILS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white shadow-md rounded-lg p-5">
              <p className="text-gray-500">Account Holder</p>
              <p className="text-lg font-semibold">
                {accountData.customerName}
              </p>
            </div>

            <div className="bg-white shadow-md rounded-lg p-5">
              <p className="text-gray-500">Email</p>
              <p className="text-lg font-semibold">{accountData.email}</p>
            </div>

            <div className="bg-white shadow-md rounded-lg p-5">
              <p className="text-gray-500">Account Number</p>
              <p className="text-lg font-semibold">{accountData.accountId}</p>
            </div>
          </div>

          {/* QUICK ACTIONS */}
          <h2 className="text-xl font-semibold mb-4 text-gray-800">
            Quick Actions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Deposit */}
            <div className="bg-white shadow-lg rounded-xl p-6 hover:shadow-xl transition">
              <ArrowDownCircle className="text-green-600 mb-3" size={40} />

              <h3 className="text-lg font-semibold">Deposit Money</h3>

              <p className="text-gray-500 mb-4">Add money to your account</p>

              <button
                onClick={() => navigate("/deposit")}
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
              >
                Deposit Now
              </button>
            </div>

            {/* Withdraw */}
            <div className="bg-white shadow-lg rounded-xl p-6 hover:shadow-xl transition">
              <ArrowUpCircle className="text-yellow-600 mb-3" size={40} />

              <h3 className="text-lg font-semibold">Withdraw Money</h3>

              <p className="text-gray-500 mb-4">Withdraw from account</p>

              <button
                onClick={() => navigate("/withdraw")}
                className="w-full bg-yellow-600 text-white py-2 rounded-lg hover:bg-yellow-700"
              >
                Withdraw Now
              </button>
            </div>

            {/* Cards */}
            <div className="bg-white shadow-lg rounded-xl p-6 hover:shadow-xl transition">
              <CreditCard className="text-blue-600 mb-3" size={40} />

              <h3 className="text-lg font-semibold">My Cards</h3>

              <p className="text-gray-500 mb-4">Manage credit & debit cards</p>

              <div className="flex flex-col gap-2">
                <button
                  onClick={() => navigate("/cards")}
                  className="bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                >
                  View Cards
                </button>

                <button
                  onClick={() => navigate("/cards/add")}
                  className="bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700"
                >
                  Add Card
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
