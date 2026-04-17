import React, { useState, useMemo, useEffect } from "react";
import { reservationApi } from "../../api/reservationApi";
import { reservationStatuses } from "../../data/mockData";
import { FiCalendar, FiRefreshCw, FiInbox, FiUser, FiMapPin } from "react-icons/fi";

const statusTabs = [
  { value: "ALL", label: "Toutes" },
  ...reservationStatuses,
];


const normalizeStatus = (status) => {
  if (!status) return "";
  let s = status.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  
  if (s === "CONFIRMED" || s === "CONFIRMEE") return "CONFIRMED";
  return s;
};

const AllReservationsPage = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ALL");

  const loadData = async () => {
    try {
      setLoading(true);
      const response = await reservationApi.getAll(); 
      
      setReservations(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error loading reservations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredReservations = useMemo(() => {
    const sorted = [...reservations].sort((a, b) => {
      const dateA = new Date(a.date_creation || a.heureDebut);
      const dateB = new Date(b.date_creation || b.heureDebut);
      return dateB - dateA;
    });

    if (activeTab === "ALL") return sorted;

    const normalizedTab = normalizeStatus(activeTab);
    return sorted.filter((r) => normalizeStatus(r.statut) === normalizedTab);
  }, [activeTab, reservations]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return "--:--";
    return timeStr.includes("T") ? timeStr.substring(11, 16) : timeStr.substring(0, 5);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-gray-500">
        <FiRefreshCw className="w-8 h-8 animate-spin mb-4 text-blue-600" />
        <p>Synchronisation avec la base de données...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gestion des Réservations</h1>
          <p className="text-gray-500 text-sm">Visualisation en temps réel de la base de données.</p>
        </div>
        <button 
          onClick={loadData} 
          className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg text-gray-600 hover:bg-gray-50 transition-all shadow-sm active:scale-95"
        >
          <FiRefreshCw className={loading ? "animate-spin" : ""} />
          Actualiser
        </button>
      </div>

      {/* Status Tabs with Correct Counts */}
      <div className="flex flex-wrap gap-2 mb-6">
        {statusTabs.map((tab) => {
          const isActive = activeTab === tab.value;
          const normalizedTab = normalizeStatus(tab.value);
          
          const count = tab.value === "ALL" 
            ? reservations.length 
            : reservations.filter(r => normalizeStatus(r.statut) === normalizedTab).length;

          return (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all border flex items-center gap-2 ${
                isActive 
                ? "bg-blue-600 text-white border-blue-600 shadow-md" 
                : "bg-white text-gray-600 border-gray-200 hover:border-blue-300"
              }`}
            >
              {tab.label}
              <span className={`px-2 py-0.5 text-xs rounded-full ${
                isActive ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-500"
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filteredReservations.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center">
          <FiInbox className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Aucune réservation trouvée pour le statut : {activeTab}</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-left">
                  <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase">ID</th>
                  <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase">Utilisateur</th>
                  <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase">Espace</th>
                  <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase">Date</th>
                  <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase">Créneau</th>
                  <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase">Statut</th>
                  <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase">Montant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredReservations.map((res) => {
                  const normStat = normalizeStatus(res.statut);
                  const statusInfo = reservationStatuses.find(s => normalizeStatus(s.value) === normStat) || {};
                  
                  return (
                    <tr key={res.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="px-5 py-4 text-sm font-medium text-gray-400">#{res.id}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-gray-100 rounded-full text-gray-500"><FiUser size={14}/></div>
                          <div>
                            <div className="text-sm font-semibold text-gray-800">
                              {res.user?.prenom || res.user?.nom ? `${res.user.prenom} ${res.user.nom}` : "N/A"}
                            </div>
                            <div className="text-xs text-gray-500">{res.user?.email || "No email"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <FiMapPin className="text-gray-400" size={14}/>
                          <span className="text-sm text-gray-800 font-medium">
                            {res.space?.nom || "Espace #" + res.space_id}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600 font-medium">
                        {formatDate(res.heureDebut || res.date)}
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatTime(res.heureDebut)} - {formatTime(res.heureFin)}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                          normStat === "CONFIRMED" ? "bg-green-100 text-green-800" :
                          normStat === "ANNULEE" ? "bg-red-100 text-red-800" :
                          "bg-yellow-100 text-yellow-800"
                        }`}>
                          {normStat === "CONFIRMED" ? "Confirmée" : 
                           normStat === "ANNULEE" ? "Annulée" : res.statut}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm font-bold text-gray-900">
                        {res.montantTotal || 0} MAD
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllReservationsPage;