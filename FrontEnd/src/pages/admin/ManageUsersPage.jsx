import React, { useState, useEffect, useMemo } from "react";
import axios from "axios"; 
import UserTable from "../../components/admin/UserTable";
import { FiSearch, FiRefreshCw } from "react-icons/fi";

const API_BASE_URL = "http://localhost:8080/api/users"; 

const ManageUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_BASE_URL);
      
      
      const formattedUsers = response.data.map((u) => ({
        ...u,
        
        name: `${u.prenom || ''} ${u.nom || ''}`.trim() || "Utilisateur",
        
        active: u.active 
      }));
      
      setUsers(formattedUsers);
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleActive = async (userId) => {
    try {
      const user = users.find(u => u.id === userId);
      await axios.put(`${API_BASE_URL}/${userId}/status`, { active: !user.active });
      loadUsers();
    } catch (error) {
      alert("Erreur lors de la modification du statut.");
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    try {
      await axios.put(`${API_BASE_URL}/${userId}/role`, { role: newRole });
      loadUsers();
    } catch (error) {
      alert("Erreur lors du changement de rôle.");
    }
  };

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const query = searchQuery.toLowerCase();
    return users.filter(user => 
      user.name?.toLowerCase().includes(query) || 
      user.email?.toLowerCase().includes(query)
    );
  }, [users, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Gestion des Utilisateurs</h1>
        <button onClick={loadUsers} className="p-2 text-gray-400 hover:text-blue-600">
          <FiRefreshCw className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom ou email..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <UserTable
        users={filteredUsers}
        onToggleActive={handleToggleActive}
        onChangeRole={handleChangeRole}
      />
    </div>
  );
};

export default ManageUsersPage;