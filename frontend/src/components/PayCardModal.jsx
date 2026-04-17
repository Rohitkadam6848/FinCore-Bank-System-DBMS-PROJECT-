import React, { useState } from "react";
import api from "../services/api";
import toast from "react-hot-toast";
import { X, CreditCard } from "lucide-react";

const PayCardModal = ({ card, onClose }) => {
  const [amount, setAmount] = useState("");
  const [desc, setDesc] = useState("");

  const handlePay = async () => {
    try {
      const res = await api.post("/cards/pay", {
        cardId: card.card_id,
        amount: Number(amount),
        description: desc,
      });

      if (res.data.success) {
        toast.success("Payment successful");
        onClose();
      }
    } catch (err) {
      console.log("ERROR:", err.response?.data);
      toast.error(err.response?.data?.error || "Payment failed");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-[400px] p-6 relative animate-fadeIn">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <CreditCard className="text-blue-600" />
          <h2 className="text-xl font-bold">Pay Using Card</h2>
        </div>

        {/* Card Info */}
        <div className="bg-gray-50 p-3 rounded-lg mb-4">
          <p className="text-sm text-gray-500">Card Holder</p>
          <p className="font-semibold">{card.card_holder}</p>

          <p className="text-sm text-gray-500 mt-2">Card Number</p>
          <p className="font-semibold">
            **** **** **** {card.card_number?.slice(-4)}
          </p>
        </div>

        {/* Amount */}
        <input
          type="number"
          placeholder="Enter Amount"
          className="border w-full p-3 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          onChange={(e) => setAmount(e.target.value)}
        />

        {/* Description */}
        <input
          placeholder="Payment Description"
          className="border w-full p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          onChange={(e) => setDesc(e.target.value)}
        />

        {/* Pay Button */}
        <button
          onClick={handlePay}
          className="bg-blue-600 hover:bg-blue-700 text-white w-full py-3 rounded-lg font-semibold transition"
        >
          Pay Now
        </button>

        {/* Cancel */}
        <button
          onClick={onClose}
          className="mt-2 w-full text-gray-500 hover:text-red-500"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default PayCardModal;
