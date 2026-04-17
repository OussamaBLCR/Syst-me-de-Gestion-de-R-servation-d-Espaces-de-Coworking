import { useState, useEffect, useMemo } from "react";
import { FiGrid, FiSearch } from "react-icons/fi";
// 1. Import the real API instead of mockData
import { spaceApi } from "../api/spaceApi"; 
import SpaceFilter from "../components/spaces/SpaceFilter";
import SpaceList from "../components/spaces/SpaceList";
import Pagination from "../components/common/Pagination";

const ITEMS_PER_PAGE = 6;

const SpacesPage = () => {
  // 2. Initialize spaces as an empty array
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    name: "",
    type: "",
    city: "",
    capacityMin: "",
    capacityMax: "",
    priceMax: "",
    equipments: [],
  });

  const [currentPage, setCurrentPage] = useState(1);

  // 3. Fetch data from Spring Boot on component mount
  useEffect(() => {
    const loadSpaces = async () => {
      try {
        setLoading(true);
        const response = await spaceApi.getAll();
        setSpaces(response.data); 
      } catch (error) {
        console.error("Failed to fetch spaces from API:", error);
      } finally {
        setLoading(false);
      }
    };
    loadSpaces();
  }, []);

  // 4. Update the filter logic to use 'spaces' instead of 'mockSpaces'
  const filteredSpaces = useMemo(() => {
    return spaces.filter((space) => {
      if (filters.name && !space.name.toLowerCase().includes(filters.name.toLowerCase())) return false;
      
      // Filter by city
      if (filters.city && space.siteName !== filters.city) return false;

      if (filters.capacityMin && space.capacity < Number(filters.capacityMin)) return false;
      if (filters.capacityMax && space.capacity > Number(filters.capacityMax)) return false;
      if (filters.priceMax && space.pricePerHour > Number(filters.priceMax)) return false;

      if (filters.equipments && filters.equipments.length > 0) {
        const spaceEquipments = space.equipments || [];
        if (!filters.equipments.every((eq) => spaceEquipments.includes(eq))) return false;
      }

      return true;
    });
  }, [filters, spaces]);

  const totalPages = Math.ceil(filteredSpaces.length / ITEMS_PER_PAGE);
  const paginatedSpaces = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredSpaces.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredSpaces, currentPage]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Chargement des espaces...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <FiGrid className="w-8 h-8 text-white/80" />
            <h1 className="text-3xl md:text-4xl font-bold text-white">Nos Espaces de Coworking</h1>
          </div>
          <p className="text-indigo-100 text-lg max-w-2xl mx-auto">
            Trouvez l'espace de travail idéal pour vos besoins.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <SpaceFilter filters={filters} onFilterChange={handleFilterChange} />
        
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <FiSearch className="w-5 h-5 text-gray-400" />
            <p className="text-gray-600 font-medium">
              <span className="text-indigo-600 font-bold">{filteredSpaces.length}</span>{" "}
              {filteredSpaces.length <= 1 ? "espace trouvé" : "espaces trouvés"}
            </p>
          </div>
        </div>

        <SpaceList spaces={paginatedSpaces} />

        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
      </div>
    </div>
  );
};

export default SpacesPage;