import { useState, useCallback, useRef } from "react";
import Map, { Marker, MapRef } from "react-map-gl/mapbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { MapPin, Search, X } from "lucide-react";
import "mapbox-gl/dist/mapbox-gl.css";

interface LocationPickerProps {
  value: string;
  coordinates?: { lat: number; lng: number } | null;
  onChange: (location: string, coordinates?: { lat: number; lng: number } | null) => void;
  placeholder?: string;
}

const LocationPicker = ({ value, coordinates, onChange, placeholder = "Search location..." }: LocationPickerProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(coordinates || null);
  const [viewState, setViewState] = useState({
    longitude: coordinates?.lng || 28.2906, // Default to Lusaka, Zambia
    latitude: coordinates?.lat || -15.3875,
    zoom: coordinates ? 12 : 10,
  });
  const mapRef = useRef<MapRef>(null);

  const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN || "";

  // Geocoding function to search for locations
  const searchLocation = useCallback(async (query: string) => {
    if (!query.trim() || !mapboxToken) return;

    setIsSearching(true);
    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${mapboxToken}&limit=5&country=zm`
      );
      const data = await response.json();
      
      if (data.features && data.features.length > 0) {
        const firstResult = data.features[0];
        const [lng, lat] = firstResult.center;
        const locationName = firstResult.place_name;
        
        setSelectedLocation({ lat, lng });
        setViewState({
          longitude: lng,
          latitude: lat,
          zoom: 14,
        });
        
        onChange(locationName, { lat, lng });
        setSearchQuery("");
        
        // Fly to location
        mapRef.current?.flyTo({
          center: [lng, lat],
          zoom: 14,
          duration: 1500,
        });
      }
    } catch (error) {
      console.error("Error searching location:", error);
    } finally {
      setIsSearching(false);
    }
  }, [mapboxToken, onChange]);

  const handleMapClick = useCallback((event: any) => {
    const { lng, lat } = event.lngLat;
    
    setSelectedLocation({ lat, lng });
    setViewState(prev => ({
      ...prev,
      longitude: lng,
      latitude: lat,
      zoom: 14,
    }));

    // Reverse geocode to get location name
    if (mapboxToken) {
      fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${mapboxToken}&limit=1`
      )
        .then(res => res.json())
        .then(data => {
          if (data.features && data.features.length > 0) {
            const locationName = data.features[0].place_name;
            onChange(locationName, { lat, lng });
          } else {
            onChange(`Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`, { lat, lng });
          }
        })
        .catch(error => {
          console.error("Error reverse geocoding:", error);
          onChange(`Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`, { lat, lng });
        });
    } else {
      onChange(`Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`, { lat, lng });
    }
  }, [mapboxToken, onChange]);

  const handleUseCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setSelectedLocation({ lat: latitude, lng: longitude });
        setViewState({
          longitude,
          latitude,
          zoom: 14,
        });

        // Reverse geocode
        if (mapboxToken) {
          fetch(
            `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${mapboxToken}&limit=1`
          )
            .then(res => res.json())
            .then(data => {
              if (data.features && data.features.length > 0) {
                const locationName = data.features[0].place_name;
                onChange(locationName, { lat: latitude, lng: longitude });
              } else {
                onChange(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`, { lat: latitude, lng: longitude });
              }
            })
            .catch(error => {
              console.error("Error reverse geocoding:", error);
              onChange(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`, { lat: latitude, lng: longitude });
            });
        } else {
          onChange(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`, { lat: latitude, lng: longitude });
        }

        mapRef.current?.flyTo({
          center: [longitude, latitude],
          zoom: 14,
          duration: 1500,
        });
      },
      (error) => {
        console.error("Error getting location:", error);
        alert("Unable to retrieve your location. Please search for a location instead.");
      }
    );
  }, [mapboxToken, onChange]);

  const clearLocation = () => {
    setSelectedLocation(null);
    onChange("", null);
    setSearchQuery("");
  };

  if (!mapboxToken) {
    return (
      <div className="space-y-2">
        <Label>Location (City/Town)</Label>
        <Input 
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          Note: Add VITE_MAPBOX_TOKEN to your .env file to enable map features
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label>Location</Label>
      
      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={placeholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                searchLocation(searchQuery);
              }
            }}
            className="pl-9"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => searchLocation(searchQuery)}
          disabled={isSearching || !searchQuery.trim()}
        >
          {isSearching ? "Searching..." : "Search"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleUseCurrentLocation}
        >
          <MapPin className="h-4 w-4" />
        </Button>
      </div>

      {/* Selected Location Display */}
      {value && (
        <div className="flex items-center justify-between p-2 bg-muted rounded-md">
          <span className="text-sm flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            {value}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearLocation}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Map */}
      <div className="border rounded-lg overflow-hidden" style={{ height: "400px" }}>
        <Map
          ref={mapRef}
          {...viewState}
          onMove={(evt) => setViewState(evt.viewState)}
          onClick={handleMapClick}
          mapboxAccessToken={mapboxToken}
          style={{ width: "100%", height: "100%" }}
          mapStyle="mapbox://styles/mapbox/streets-v12"
        >
          {selectedLocation && (
            <Marker
              longitude={selectedLocation.lng}
              latitude={selectedLocation.lat}
              anchor="bottom"
            >
              <div className="bg-primary text-primary-foreground rounded-full p-2 shadow-lg">
                <MapPin className="h-5 w-5" />
              </div>
            </Marker>
          )}
        </Map>
      </div>

      {selectedLocation && (
        <p className="text-xs text-muted-foreground">
          Coordinates: {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
        </p>
      )}
    </div>
  );
};

export default LocationPicker;
