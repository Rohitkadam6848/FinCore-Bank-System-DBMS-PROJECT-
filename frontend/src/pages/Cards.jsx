import React, { useEffect, useState } from "react";
import api from "../services/api";
import CardUI from "../components/CardUI";
import PayCardModal from "../components/PayCardModal";
import Navbar from "../components/Navbar";
import { CreditCard, Clock, AlertCircle } from "lucide-react";

const Cards = () => {
  const [cards, setCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [history, setHistory] = useState([]);
  const [dues, setDues] = useState([]);

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    try {
      const res = await api.get("/cards");
      setCards(res.data.data || []);
    } catch (err) {
      setCards([]);
    }
  };

  const fetchHistory = async (cardId) => {
    try {
      localStorage.setItem("lastCardId", cardId);

      const res = await api.get(`/cards/details/${cardId}`);

      setHistory(res.data.data.transactions || []);
      setDues(res.data.data.dues || []);
    } catch (err) {
      setHistory([]);
      setDues([]);
    }
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800">My Cards</h1>
            <p className="text-gray-500">Manage your credit & debit cards</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* LEFT SIDEBAR */}
            <div className="lg:col-span-1 space-y-6">
              {/* Payment History */}
              <div className="bg-white rounded-xl shadow-md p-5">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Clock size={18} />
                  Payment History
                </h2>

                {history.length === 0 ? (
                  <p className="text-gray-400 text-sm">No history yet</p>
                ) : (
                  history.map((h, i) => (
                    <div
                      key={i}
                      className="bg-gray-50 hover:bg-gray-100 transition p-3 mb-3 rounded-lg"
                    >
                      <p className="font-semibold text-gray-700 capitalize">
                        {h.type}
                      </p>

                      <p className="text-green-600 font-bold">₹{h.amount}</p>

                      <p className="text-xs text-gray-400">
                        {new Date(h.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Due Payments */}
              <div className="bg-white rounded-xl shadow-md p-5">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <AlertCircle size={18} />
                  Due Payments
                </h2>

                {dues.length === 0 ? (
                  <p className="text-gray-400 text-sm">No dues available</p>
                ) : (
                  dues.map((d) => (
                    <div
                      key={d.due_id}
                      className="bg-red-50 p-3 mb-3 rounded-lg border border-red-200"
                    >
                      <p className="font-semibold text-red-700">₹{d.amount}</p>

                      <p className="text-xs text-gray-600">
                        Due: {new Date(d.due_date).toLocaleDateString()}
                      </p>

                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded ${
                          d.status === "paid"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-200 text-red-700"
                        }`}
                      >
                        {d.status}
                      </span>

                      {d.status === "pending" && (
                        <button
                          onClick={async () => {
                            try {
                              await api.post("/cards/pay-due", {
                                dueId: d.due_id,
                              });

                              const lastCardId =
                                localStorage.getItem("lastCardId");

                              if (lastCardId) {
                                fetchHistory(lastCardId);
                                fetchCards();
                              }
                            } catch (err) {
                              console.log(err);
                            }
                          }}
                          className="mt-2 w-full bg-green-600 text-white text-sm py-1 rounded hover:bg-green-700"
                        >
                          Pay Now
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* MAIN AREA */}
            <div className="lg:col-span-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {cards.map((card) => (
                  <div
                    key={card.card_id}
                    className="transform hover:scale-105 transition cursor-pointer"
                    onClick={() => fetchHistory(card.card_id)}
                  >
                    <CardUI card={card} onPay={setSelectedCard} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {selectedCard && (
            <PayCardModal
              card={selectedCard}
              onClose={() => setSelectedCard(null)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default Cards;
