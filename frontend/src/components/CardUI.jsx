import React from "react";
import { CreditCard } from "lucide-react";

const CardUI = ({ card, onPay }) => {
  const limit = Number(card.card_limit || 0);
  const used = Number(card.used_amount || 0);
  const available = limit - used;

  const cardColor =
    card.card_type === "credit"
      ? "from-indigo-600 via-purple-600 to-pink-600"
      : "from-blue-600 via-cyan-600 to-teal-500";

  return (
    <div className="flex flex-col items-center gap-4">
      {/* ================= CARD ================= */}
      <div
        onClick={() => onPay && onPay(card)}
        className={`w-[380px] h-[230px] cursor-pointer rounded-2xl text-white shadow-2xl p-6 
        bg-gradient-to-r ${cardColor}
        hover:scale-105 transition-all duration-300 relative overflow-hidden`}
      >
        {/* Glow */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-black opacity-10 rounded-full"></div>

        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold tracking-widest">
            {card.card_type?.toUpperCase()} CARD
          </h2>

          <CreditCard size={26} />
        </div>

        {/* Chip */}
        <div className="mt-5">
          <div className="w-12 h-8 bg-yellow-400 rounded-md"></div>
        </div>

        {/* Number */}
        <div className="mt-4 text-2xl tracking-[6px] font-mono">
          **** **** **** {card.card_number?.slice(-4)}
        </div>

        {/* Footer */}
        <div className="absolute bottom-5 left-6 right-6 flex justify-between text-sm">
          <div>
            <p className="text-xs opacity-70">CARD HOLDER</p>
            <p className="font-semibold uppercase">{card.card_holder}</p>
          </div>

          <div>
            <p className="text-xs opacity-70">EXPIRES</p>
            <p className="font-semibold">
              {card.end_date ? card.end_date.split("T")[0] : "N/A"}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs opacity-70">BANK</p>
            <p className="font-bold">FINBANK</p>
          </div>
        </div>
      </div>

      {/* ================= INFO PANEL ================= */}
      <div className="w-[380px] bg-white rounded-xl shadow-lg p-5 text-sm">
        <div className="flex justify-between mb-2">
          <span className="font-medium">Total Limit</span>
          <span className="font-bold text-blue-600">₹ {limit}</span>
        </div>

        <div className="flex justify-between mb-2">
          <span className="font-medium">Used Amount</span>
          <span className="font-bold text-red-500">₹ {used}</span>
        </div>

        <div className="flex justify-between mb-3">
          <span className="font-medium">Available</span>
          <span className="font-bold text-green-600">₹ {available}</span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full transition-all duration-500"
            style={{
              width: `${limit ? (used / limit) * 100 : 0}%`,
            }}
          ></div>
        </div>

        {/* PAY BUTTON */}
        <button
          onClick={() => onPay(card)}
          className="mt-4 w-full bg-gradient-to-r from-blue-600 to-purple-600 
          text-white py-2 rounded-lg hover:opacity-90 transition font-semibold"
        >
          Pay Now
        </button>
      </div>
    </div>
  );
};

export default CardUI;
