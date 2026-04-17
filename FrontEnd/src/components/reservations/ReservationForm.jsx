import React, { useState, useEffect, useMemo } from "react";
import { FiCalendar, FiClock } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { reservationApi } from "../../api/reservationApi";


const OPENING_HOURS = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

export default function ReservationForm({ space }) {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [busySlots, setBusySlots] = useState([]); 
  const [loading, setLoading] = useState(false);

  
  useEffect(() => {
    const fetchAvailability = async () => {
      if (!selectedDate || !space?.id) return;
      
      try {
        
        const response = await reservationApi.getBusySlots(space.id, `${selectedDate}T00:00:00`);
        setBusySlots(response.data); 
      } catch (error) {
        console.error("Error fetching busy slots:", error);
      }
    };

    fetchAvailability();
  }, [selectedDate, space?.id]);

  
  const isSlotReserved = (hourString) => {
    const targetHour = parseInt(hourString.split(":")[0]);
    return busySlots.some(busy => {
      
      const busyDate = new Date(busy.date || busy.heureDebut);
      return busyDate.getHours() === targetHour && busy.statut !== "ANNULEE";
    });
  };

  const totalPrice = useMemo(() => {
    return selectedSlots.length * (space?.pricePerHour || 0);
  }, [selectedSlots, space]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedSlots.length === 0 || loading) return;
    setLoading(true);

    const sortedSlots = [...selectedSlots].sort();
    const startTime = sortedSlots[0];
    const lastSlot = sortedSlots[sortedSlots.length - 1];
    const endHour = parseInt(lastSlot.split(":")[0]) + 1;
    const endTime = `${endHour.toString().padStart(2, "0")}:00`;

    const payload = {
      date: `${selectedDate}T00:00:00`,
      heureDebut: `${selectedDate}T${startTime}:00`,
      heureFin: `${selectedDate}T${endTime}:00`,
      montantTotal: totalPrice,
      statut: "CONFIRMED",
      user: { id: user.id },
      space: { id: space.id }
    };

    try {
      await reservationApi.create(payload);
      alert("Réservation réussie !");
      setSelectedSlots([]);
      
      
      const response = await reservationApi.getBusySlots(space.id, `${selectedDate}T00:00:00`);
      setBusySlots(response.data);
    } catch (error) {
      alert("3amrin a khoya bedel sa3a");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold">Réserver : {space?.name}</h2>
        <p className="text-sm text-gray-500">{space?.pricePerHour} MAD / heure</p>
      </div>

      <div className="mb-6">
        <label className="flex items-center gap-2 text-sm font-medium mb-2"><FiCalendar /> Date</label>
        <input 
          type="date" 
          value={selectedDate} 
          onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlots([]); }}
          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
        />
      </div>

      <div className="mb-6">
        <label className="flex items-center gap-2 text-sm font-medium mb-3"><FiClock /> Créneaux horaires</label>
        {!selectedDate ? (
          <p className="text-sm text-gray-400 italic">Choisissez une date...</p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {OPENING_HOURS.map((slot) => {
              const reserved = isSlotReserved(slot);
              const selected = selectedSlots.includes(slot);

              return (
                <button
                  key={slot}
                  type="button"
                  disabled={reserved}
                  onClick={() => setSelectedSlots(prev => 
                    prev.includes(slot) ? prev.filter(s => s !== slot) : [...prev, slot]
                  )}
                  className={`p-2 text-sm rounded-lg border transition-all ${
                    reserved 
                      ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed" 
                      : selected 
                        ? "bg-blue-600 text-white border-blue-600 shadow-md" 
                        : "bg-white text-gray-700 border-gray-300 hover:border-blue-500"
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mb-6 p-4 bg-gray-50 rounded-lg flex justify-between items-center">
        <span className="text-sm font-medium text-gray-600">{selectedSlots.length}h x {space?.pricePerHour} MAD</span>
        <span className="text-xl font-bold text-blue-700">{totalPrice.toFixed(2)} MAD</span>
      </div>

      <button 
        type="submit" 
        disabled={selectedSlots.length === 0 || loading}
        className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold shadow-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? "Chargement..." : "Réserver maintenant"}
      </button>
    </form>
  );
}