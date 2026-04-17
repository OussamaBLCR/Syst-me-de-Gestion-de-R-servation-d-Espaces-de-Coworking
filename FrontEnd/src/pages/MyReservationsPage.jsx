import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiInbox,
} from "react-icons/fi";
import { reservationApi } from "../api/reservationApi";
import ReservationCard from "../components/reservations/ReservationCard";
import { useAuth } from "../context/AuthContext";

const TABS = [
  { key: "ALL", label: "Toutes", icon: FiCalendar },
  { key: "EN_ATTENTE", label: "En attente", icon: FiClock },
  { key: "CONFIRMED", label: "Confirmées", icon: FiCheckCircle },
  { key: "TERMINEE", label: "Terminées", icon: FiAlertCircle },
  { key: "ANNULEE", label: "Annulées", icon: FiXCircle },
];

const MyReservationsPage = () => {
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState("ALL");
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReservations = async () => {
      if (!user?.id) return;
      try {
        setLoading(true);
        const response = await reservationApi.getMyReservations(user.id);
        setReservations(response.data);
      } catch (error) {
        console.error("Error fetching reservations:", error);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchReservations();
    }
  }, [user?.id, isAuthenticated]);

  const sortedReservations = useMemo(() => {
    return [...reservations].sort((a, b) => {
      return new Date(b.heureDebut) - new Date(a.heureDebut);
    });
  }, [reservations]);

  const filteredReservations = useMemo(() => {
    if (activeTab === "ALL") return sortedReservations;
    return sortedReservations.filter((r) => r.statut === activeTab);
  }, [sortedReservations, activeTab]);

  const statusCounts = useMemo(() => {
    const counts = { ALL: reservations.length };
    TABS.forEach((tab) => {
      if (tab.key !== "ALL") {
        counts[tab.key] = reservations.filter((r) => r.statut === tab.key).length;
      }
    });
    return counts;
  }, [reservations]);

  const handleCancel = async (reservationId) => {
    const confirmed = window.confirm("Voulez-vous vraiment annuler cette réservation ?");
    if (confirmed) {
      try {
        await reservationApi.cancel(reservationId);
        setReservations(prev => 
          prev.map(r => r.id === reservationId ? { ...r, statut: "ANNULEE" } : r)
        );
      } catch (error) {
        alert("Erreur lors de l'annulation.");
      }
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-5">
            <FiCalendar className="w-10 h-10 text-indigo-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-3">Connexion requise</h1>
          <p className="text-gray-500 mb-6 max-w-md">Vous devez être connecté pour accéder à vos réservations.</p>
          <Link to="/login" className="bg-indigo-600 text-white font-medium py-3 px-6 rounded-lg">Se connecter</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 py-12 px-4 text-white">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <FiCalendar /> Mes Réservations
          </h1>
          <p className="mt-2 opacity-90">Gérez vos réservations d'espaces en temps réel.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm border mb-8 flex overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key ? "border-indigo-600 text-indigo-600 bg-indigo-50" : "border-transparent text-gray-500"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span className="ml-1 px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600">
                {statusCounts[tab.key] || 0}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12">Chargement...</div>
        ) : filteredReservations.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <FiInbox className="w-10 h-10 text-gray-400 mx-auto mb-5" />
            <h3 className="text-lg font-semibold text-gray-700">Aucune réservation</h3>
            <p className="text-gray-500 mb-6">Explorez nos espaces pour commencer.</p>
            <Link to="/spaces" className="bg-indigo-600 text-white py-2.5 px-6 rounded-lg">Explorer</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReservations.map((reservation) => (
              <ReservationCard
                key={reservation.id}
                reservation={reservation}
                onCancel={handleCancel}
              />
            ))}
          </div>
        )}

        {reservations.length > 0 && (
          <div className="mt-8 bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase">Résumé</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-700">{statusCounts["CONFIRMED"] || 0}</div>
                <div className="text-xs text-green-600 font-medium">Confirmées</div>
              </div>
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-700">{statusCounts["EN_ATTENTE"] || 0}</div>
                <div className="text-xs text-yellow-600 font-medium">En attente</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-700">{statusCounts["TERMINEE"] || 0}</div>
                <div className="text-xs text-gray-600 font-medium">Terminées</div>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-700">{statusCounts["ANNULEE"] || 0}</div>
                <div className="text-xs text-red-600 font-medium">Annulées</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyReservationsPage;