import { useState, useMemo, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiUsers,
  FiMapPin,
  FiDollarSign,
  FiStar,
  FiCheckCircle,
  FiLogIn,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

// Import your API service
import { spaceApi } from "../api/spaceApi"; 
import ReviewItem from "../components/reviews/ReviewItem";
import ReviewForm from "../components/reviews/ReviewForm";
import ReservationForm from "../components/reservations/ReservationForm";
import { useAuth } from "../context/AuthContext";

const TYPE_CONFIG = {
  MEETING_ROOM: { label: "Salle de réunion", badgeClass: "bg-blue-100 text-blue-800" },
  PRIVATE_OFFICE: { label: "Bureau individuel", badgeClass: "bg-green-100 text-green-800" },
  OPEN_SPACE: { label: "Open Space", badgeClass: "bg-purple-100 text-purple-800" },
  GAMING_SUITE: { label: "Suite Gaming", badgeClass: "bg-red-100 text-red-800" },
};

const SpaceDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isMember } = useAuth();

  // --- State Management ---
  const [space, setSpace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [reviews, setReviews] = useState([]);

  // --- Data Fetching ---
  useEffect(() => {
    const fetchSpaceDetails = async () => {
      try {
        setLoading(true);
        const response = await spaceApi.getById(id);
        setSpace(response.data);
        // Note: Reviews fetching will be implemented once we have ReviewApi
      } catch (error) {
        console.error("Error fetching space details:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSpaceDetails();
  }, [id]);

  // Calculate average rating safely
  const averageRating = useMemo(() => {
    if (!reviews || reviews.length === 0) return "0.0";
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  // Photo Navigation
  const nextPhoto = () => {
    if (space?.photos?.length > 1) {
      setCurrentPhotoIndex((prev) => (prev + 1) % space.photos.length);
    }
  };

  const prevPhoto = () => {
    if (space?.photos?.length > 1) {
      setCurrentPhotoIndex((prev) => (prev - 1 + space.photos.length) % space.photos.length);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!space) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <FiMapPin className="w-12 h-12 text-gray-400 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Espace non trouvé</h1>
          <Link to="/spaces" className="inline-flex items-center gap-2 text-indigo-600 font-medium">
            <FiArrowLeft /> Retour aux espaces
          </Link>
        </div>
      </div>
    );
  }

  const typeConfig = TYPE_CONFIG[space.type] || {
    label: space.type || "Espace",
    badgeClass: "bg-gray-100 text-gray-800",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Image Section */}
      <div className="relative h-72 md:h-96 lg:h-[28rem] bg-gray-900 overflow-hidden">
        {space.photos && space.photos.length > 0 ? (
          <img
            src={space.photos[currentPhotoIndex]}
            alt={space.name}
            className="w-full h-full object-cover opacity-90"
          />
        ) : (
          <div className="w-full h-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
            {space.name}
          </div>
        )}

        {/* Navigation Buttons */}
        {space.photos?.length > 1 && (
          <>
            <button onClick={prevPhoto} className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/40 p-2 rounded-full text-white hover:bg-black/60">
              <FiChevronLeft size={24} />
            </button>
            <button onClick={nextPhoto} className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/40 p-2 rounded-full text-white hover:bg-black/60">
              <FiChevronRight size={24} />
            </button>
          </>
        )}

        <button onClick={() => navigate("/spaces")} className="absolute top-4 left-4 bg-black/40 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2">
          <FiArrowLeft /> Retour
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Header Info */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-3xl font-bold text-gray-900">{space.name}</h1>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${typeConfig.badgeClass}`}>
                      {typeConfig.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500">
                    <FiMapPin /> <span>{space.siteName || "Site non spécifié"}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-indigo-600">{space.pricePerHour} MAD</div>
                  <span className="text-sm text-gray-500">par heure</span>
                </div>
              </div>

              {/* Stats Bar */}
              <div className="flex gap-6 py-4 border-y border-gray-100">
                <div className="flex items-center gap-2"><FiUsers className="text-indigo-500"/> {space.capacity} places</div>
                <div className="flex items-center gap-2"><FiStar className="text-yellow-400 fill-current"/> {averageRating} ({reviews.length} avis)</div>
              </div>

              <div className="mt-4">
                <h2 className="text-lg font-semibold mb-2">Description</h2>
                <p className="text-gray-600">{space.description || "Aucune description fournie."}</p>
              </div>
            </div>

            {/* Equipment List */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h2 className="text-lg font-semibold mb-4">Équipements</h2>
              <div className="flex flex-wrap gap-2">
                {space.equipments?.map((eq) => (
                  <span key={eq} className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-2">
                    <FiCheckCircle size={14} /> {eq}
                  </span>
                )) || <p className="text-gray-400 text-sm">Aucun équipement listé.</p>}
              </div>
            </div>
          </div>

          {/* Reservation Column */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              {isAuthenticated ? (
                <ReservationForm space={space} onSubmit={(data) => console.log("Reservation:", data)} />
              ) : (
                <div className="bg-white rounded-xl shadow-sm border p-6 text-center">
                  <FiLogIn className="w-10 h-10 text-indigo-500 mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Connectez-vous pour réserver</h3>
                  <Link to="/login" className="block w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold">Se connecter</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpaceDetailPage;