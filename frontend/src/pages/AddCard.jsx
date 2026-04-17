import React, { useState } from "react";
import api from "../services/api";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { CreditCard } from "lucide-react";

const AddCard = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    cardHolder: "",
    cardNumber: "",
    cardType: "credit",
    startDate: "",
    endDate: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/cards/add", form);

      if (res.data.success) {
        toast.success("Card added successfully");
        navigate("/cards");
      }
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to add card");
    }
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100 py-10">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
          {/* Card Preview */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-2xl shadow-lg h-56 flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <CreditCard size={32} />
              <span className="uppercase text-sm">{form.cardType}</span>
            </div>

            <div className="text-xl tracking-widest">
              {form.cardNumber || "XXXX XXXX XXXX XXXX"}
            </div>

            <div className="flex justify-between text-sm">
              <div>
                <p className="text-gray-200">Card Holder</p>
                <p className="font-semibold">
                  {form.cardHolder || "YOUR NAME"}
                </p>
              </div>

              <div>
                <p className="text-gray-200">Expiry</p>
                <p className="font-semibold">{form.endDate || "MM/YY"}</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white p-6 rounded-2xl shadow-md">
            <h2 className="text-2xl font-bold mb-6">Add New Card</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                name="cardHolder"
                placeholder="Card Holder Name"
                onChange={handleChange}
                className="w-full border rounded-lg p-3"
                required
              />

              <input
                name="cardNumber"
                placeholder="Card Number"
                onChange={handleChange}
                className="w-full border rounded-lg p-3"
                required
              />

              <select
                name="cardType"
                onChange={handleChange}
                className="w-full border rounded-lg p-3"
              >
                <option value="credit">Credit Card</option>
                <option value="debit">Debit Card</option>
              </select>

              <div className="grid grid-cols-2 gap-4">
                <input
                  type="date"
                  name="startDate"
                  onChange={handleChange}
                  className="border rounded-lg p-3"
                />

                <input
                  type="date"
                  name="endDate"
                  onChange={handleChange}
                  className="border rounded-lg p-3"
                />
              </div>

              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-semibold">
                Add Card
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddCard;
