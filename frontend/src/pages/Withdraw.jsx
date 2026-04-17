import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { ArrowUpCircle, DollarSign, Wallet } from "lucide-react";

const Withdraw = () => {
  const navigate = useNavigate();
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      const response = await api.get("/banking/account");
      setBalance(Number(response.data.balance));
    } catch (error) {
      toast.error("Failed to fetch balance");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const withdrawAmount = parseFloat(amount);
    if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (withdrawAmount > balance) {
      toast.error("Insufficient balance");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/banking/withdraw", {
        amount: withdrawAmount,
      });

      if (response.data.success) {
        toast.success(response.data.message);

        setTimeout(() => {
          navigate("/dashboard");
        }, 1500);
      }
    } catch (error) {
      toast.error(error.response?.data?.error || "Withdrawal failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-800">Withdraw Money</h1>
            <p className="text-gray-500">Withdraw funds from your account</p>
          </div>

          <div className="max-w-md mx-auto">
            {/* Balance Card */}
            <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-xl shadow-lg p-6 mb-6">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm opacity-80">Available Balance</p>

                  <h2 className="text-3xl font-bold">${balance.toFixed(2)}</h2>
                </div>

                <Wallet size={40} />
              </div>
            </div>

            {/* Withdraw Card */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              {/* Icon */}
              <div className="flex justify-center mb-4">
                <div className="bg-yellow-100 p-4 rounded-full">
                  <ArrowUpCircle size={35} className="text-yellow-600" />
                </div>
              </div>

              <h2 className="text-xl font-semibold text-center mb-6">
                Quick Withdraw
              </h2>

              <form onSubmit={handleSubmit}>
                {/* Amount */}
                <div className="mb-6">
                  <label className="block text-gray-700 text-sm font-semibold mb-2">
                    Amount to Withdraw
                  </label>

                  <div className="flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-yellow-500">
                    <DollarSign className="text-gray-400 mr-2" size={18} />

                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                      step="0.01"
                      min="0.01"
                      max={balance}
                      className="w-full outline-none"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {/* Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-yellow-600 text-white py-2 rounded-lg font-semibold hover:bg-yellow-700 transition disabled:opacity-50"
                >
                  {loading ? "Processing..." : "Withdraw Money"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Withdraw;
