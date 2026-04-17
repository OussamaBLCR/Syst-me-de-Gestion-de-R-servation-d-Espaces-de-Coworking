import React, { useState, useEffect } from "react";
import { spaceApi } from "../../api/spaceApi"; 
import { spaceTypes, mockSites } from "../../data/mockData";
import { FiPlus, FiEdit, FiTrash2, FiSave, FiX, FiRefreshCw } from "react-icons/fi";

const emptyForm = {
  name: "",
  type: "MEETING_ROOM",
  siteId: "",
  capacity: "",
  pricePerHour: "",
  description: "",
  equipments: "",
};

const ManageSpacesPage = () => {
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const loadSpaces = async () => {
    try {
      setLoading(true);
      const response = await spaceApi.getAll();
      setSpaces(response.data);
    } catch (error) {
      console.error("Failed to fetch spaces:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSpaces();
  }, []);

  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (space) => {
    setForm({
      name: space.name,
      type: space.type,
      siteId: String(space.site?.id || ""),
      capacity: String(space.capacity),
      pricePerHour: String(space.pricePerHour),
      description: space.description || "",
      equipments: Array.isArray(space.equipments) ? space.equipments.join(", ") : "",
    });
    setEditingId(space.id);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const equipmentsArray = form.equipments
      .split(",")
      .map((eq) => eq.trim())
      .filter(Boolean);

    
    const spaceData = {
      name: form.name,               
      type: form.type,               
      description: form.description, 
      pricePerHour: Number(form.pricePerHour), 
      capacity: Number(form.capacity),         
      equipments: equipmentsArray,             
      site: { id: Number(form.siteId) }        
    };

    try {
      if (editingId) {
        await spaceApi.update(editingId, spaceData);
      } else {
        await spaceApi.create(spaceData);
      }
      await loadSpaces();
      closeForm();
    } catch (error) {
      console.error("Backend Error:", error.response?.data);
      alert("Error saving space. Ensure all fields are valid.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await spaceApi.delete(id);
      await loadSpaces();
      setDeleteConfirm(null);
    } catch (error) {
      alert("Delete failed.");
    }
  };

  if (loading) return <div className="p-10 text-center text-gray-500">Connecting to Backend...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Gestion des Espaces</h1>
        <div className="flex gap-2">
            <button onClick={loadSpaces} className="p-2 text-gray-400 hover:text-blue-600">
                <FiRefreshCw className={loading ? "animate-spin" : ""} />
            </button>
            <button
            onClick={openAddForm}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
            >
            <FiPlus className="w-4 h-4" /> Ajouter un espace
            </button>
        </div>
      </div>

      <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Nom</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Type</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Capacité</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Prix/h</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {spaces.map((space) => (
              <tr key={space.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-4 text-sm font-medium text-gray-800">{space.name}</td>
                <td className="px-5 py-4 text-sm text-gray-600">{space.type}</td>
                <td className="px-5 py-4 text-sm text-gray-600">{space.capacity} pax</td>
                <td className="px-5 py-4 text-sm font-medium text-gray-800">{space.pricePerHour} MAD</td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEditForm(space)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><FiEdit /></button>
                    <button onClick={() => setDeleteConfirm(space.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><FiTrash2 /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-5">
            <h2 className="text-lg font-semibold mb-4">{editingId ? "Modifier" : "Ajouter"} un espace</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" name="name" value={form.name} onChange={handleChange} required placeholder="Nom" className="w-full p-2 border rounded" />
              <div className="grid grid-cols-2 gap-4">
                <select name="type" value={form.type} onChange={handleChange} className="w-full p-2 border rounded">
                  <option value="MEETING_ROOM">Salle de réunion</option>
                  <option value="COWORKING_DESK">Espace Coworking</option>
                  <option value="PRIVATE_OFFICE">Bureau Privé</option>
                </select>
                <select name="siteId" value={form.siteId} onChange={handleChange} required className="w-full p-2 border rounded">
                  <option value="">Sélectionner Site</option>
                  {mockSites.map(site => <option key={site.id} value={site.id}>{site.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input type="number" name="capacity" value={form.capacity} onChange={handleChange} required placeholder="Capacité" className="w-full p-2 border rounded" />
                <input type="number" name="pricePerHour" value={form.pricePerHour} onChange={handleChange} required placeholder="Prix" className="w-full p-2 border rounded" />
              </div>
              <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" className="w-full p-2 border rounded" />
              <input type="text" name="equipments" value={form.equipments} onChange={handleChange} placeholder="Equipements (séparés par virgule)" className="w-full p-2 border rounded" />
              
              <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={closeForm} className="px-4 py-2 bg-gray-100 rounded">Annuler</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <p className="mb-4">Confirmer la suppression ?</p>
            <div className="flex gap-2">
              <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 bg-gray-200 rounded">Non</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="px-4 py-2 bg-red-600 text-white rounded">Oui, Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageSpacesPage;