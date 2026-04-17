import React, { useState, useEffect } from "react";
import axios from "axios"; 
import { reservationApi } from "../../api/reservationApi";
import StatCard from "../../components/admin/StatCard";
import { FiCalendar, FiDollarSign, FiUsers, FiTrendingUp } from "react-icons/fi";

const DashboardPage = () => {
  const [data, setData] = useState({
    totalReservations: 0,
    totalRevenue: 0,
    totalUsers: 0,
    occupancyRate: 0,
    reservations: []
  });
  const [loading, setLoading] = useState(true);

useEffect(() => {
  const fetchStats = async () => {
    try {
      
      const response = await axios.get('http://localhost:8080/api/admin/dashboard/stats');
      const stats = response.data;

      setData({
        totalReservations: stats.totalReservations,
        totalRevenue: stats.totalRevenue,
        totalUsers: stats.totalUsers,
        occupancyRate: stats.occupancyRate,
        reservations: [] 
      });
    } catch (error) {
      console.error("Error fetching unified dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };
  fetchStats();
}, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-lg font-medium text-indigo-600 animate-pulse">
        Chargement des données en temps réel...
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Tableau de bord Réel</h1>
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </span>
          <span className="text-sm font-medium text-green-600">Base de données connectée</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Reservations"
          value={data.totalReservations}
          icon={<FiCalendar className="w-5 h-5" />}
          color="blue"
        />
        <StatCard
          title="Revenus"
          value={`${data.totalRevenue.toLocaleString("fr-FR")} MAD`}
          icon={<FiDollarSign className="w-5 h-5" />}
          color="green"
        />
        <StatCard 
          title="Taux d'occupation" 
          value={`${data.occupancyRate}%`} 
          icon={<FiTrendingUp className="w-5 h-5" />} 
          color="yellow" 
        />
        <StatCard 
          title="Utilisateurs" 
          value={data.totalUsers} 
          icon={<FiUsers className="w-5 h-5" />} 
          color="purple" 
        />
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-700">Aperçu de l'activité</h2>
        </div>
        <p className="text-sm text-gray-500 italic">
          Actuellement, vous avez <strong>{data.totalUsers}</strong> membres enregistrés dans le système.
        </p>
      </div>
    </div>
  );
};

export default DashboardPage;