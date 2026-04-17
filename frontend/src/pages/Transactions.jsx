import React, { useState, useEffect } from "react";
import api from "../services/api";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { ArrowDownCircle, ArrowUpCircle, Clock } from "lucide-react";

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await api.get("/banking/transactions");
      setTransactions(response.data.data);
    } catch (error) {
      toast.error("Failed to fetch transactions");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-xl">Loading transactions...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800">
              Transaction History
            </h1>
            <p className="text-gray-500">View all your banking activity</p>
          </div>

          {transactions.length === 0 ? (
            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              <p className="text-gray-500 text-lg">No transactions found</p>
              <p className="text-gray-400 mt-2">Make a deposit or withdrawal</p>
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.map((transaction) => {
                const isDeposit = transaction.type === "deposit";

                return (
                  <div
                    key={transaction.id}
                    className="bg-white rounded-xl shadow-md p-5 hover:shadow-lg transition"
                  >
                    <div className="flex justify-between items-center">
                      {/* Left */}
                      <div className="flex items-center gap-4">
                        <div
                          className={`p-3 rounded-full ${
                            isDeposit ? "bg-green-100" : "bg-red-100"
                          }`}
                        >
                          {isDeposit ? (
                            <ArrowDownCircle
                              className="text-green-600"
                              size={28}
                            />
                          ) : (
                            <ArrowUpCircle className="text-red-600" size={28} />
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-gray-800 capitalize">
                            {transaction.type}
                          </p>

                          <p className="text-sm text-gray-500 flex items-center gap-1">
                            <Clock size={14} />
                            {formatDate(transaction.date)}
                          </p>
                        </div>
                      </div>

                      {/* Right */}
                      <div className="text-right">
                        <p
                          className={`text-lg font-bold ${
                            isDeposit ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {isDeposit ? "+" : "-"}$
                          {parseFloat(transaction.amount).toFixed(2)}
                        </p>

                        <p className="text-sm text-gray-400">
                          ID: #{transaction.id}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Transactions;
