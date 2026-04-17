import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { ArrowDownCircle, DollarSign } from "lucide-react";

const Deposit = () => {
  const navigate = useNavigate();
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const depositAmount = parseFloat(amount);
    if (isNaN(depositAmount) || depositAmount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/banking/deposit", {
        amount: depositAmount,
      });

      if (response.data.success) {
        toast.success(response.data.message);

        setTimeout(() => {
          navigate("/dashboard");
        }, 1500);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Deposit failed");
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
            <h1 className="text-3xl font-bold text-gray-800">Deposit Money</h1>
            <p className="text-gray-500">Add funds to your banking account</p>
          </div>

          <div className="max-w-md mx-auto">
            {/* Card */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              {/* Icon */}
              <div className="flex justify-center mb-4">
                <div className="bg-green-100 p-4 rounded-full">
                  <ArrowDownCircle size={35} className="text-green-600" />
                </div>
              </div>

              <h2 className="text-xl font-semibold text-center mb-6">
                Quick Deposit
              </h2>

              <form onSubmit={handleSubmit}>
                {/* Amount */}
                <div className="mb-6">
                  <label className="block text-gray-700 text-sm font-semibold mb-2">
                    Amount to Deposit
                  </label>

                  <div className="flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-green-500">
                    <DollarSign className="text-gray-400 mr-2" size={18} />

                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                      step="0.01"
                      min="0.01"
                      className="w-full outline-none"
                      placeholder="0.00"
                    />
                  </div>

                  <p className="text-sm text-gray-500 mt-1">
                    Minimum deposit: $0.01
                  </p>
                </div>

                {/* Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50"
                >
                  {loading ? "Processing..." : "Deposit Money"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Deposit;
