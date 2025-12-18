import { useState, useEffect, useRef } from 'react';
import { MdAdd, MdDelete, MdLocationOn } from 'react-icons/md';
import AddressAutocomplete from './AddressAutocomplete';
import styles from './LocationSelection.module.scss';

const LocationSelection = ({
  locations = [],
  onChange,
  onNext,
  onBack,
}) => {
  const [numberOfLocations, setNumberOfLocations] = useState(locations.length > 0 ? locations.length : 1);
  const [showLocationForms, setShowLocationForms] = useState(locations.length > 0);
  const isInternalUpdateRef = useRef(false);
  const lastLocationsRef = useRef(null);
  
  const [localLocations, setLocalLocations] = useState(() => {
    if (locations && locations.length > 0) {
      return locations.map((loc, index) => ({
        id: loc.id || Date.now() + index,
        address: loc.address || '',
        lat: loc.lat || null,
        lng: loc.lng || null,
        name: loc.name || `Location ${index + 1}`,
        coverage_type: loc.coverage_type || '',
        limit: loc.limit || '',
      }));
    }
    return [];
  });

  // Track the last locations to detect actual changes
  useEffect(() => {
    lastLocationsRef.current = JSON.stringify(locations);
  }, [locations]);

  useEffect(() => {
    // Skip if this is an internal update (we just called onChange)
    if (isInternalUpdateRef.current) {
      isInternalUpdateRef.current = false;
      return;
    }
    
    // Only update from props if locations prop actually changed
    if (locations && locations.length > 0) {
      setLocalLocations(prevLocations => {
        const currentLocationsStr = JSON.stringify(prevLocations);
        const newLocationsStr = JSON.stringify(locations);
        
        // Only update if the locations actually changed
        if (currentLocationsStr !== newLocationsStr) {
          // Merge with existing data to preserve any fields
          const updated = locations.map((loc, index) => {
            const existing = prevLocations.find(l => l.id === loc.id) || 
                            prevLocations[index];
            return {
              id: loc.id || existing?.id || Date.now() + index,
              address: loc.address !== undefined ? loc.address : (existing?.address || ''),
              lat: loc.lat !== undefined ? loc.lat : (existing?.lat || null),
              lng: loc.lng !== undefined ? loc.lng : (existing?.lng || null),
              name: loc.name || existing?.name || `Location ${index + 1}`,
              coverage_type: loc.coverage_type || existing?.coverage_type || '',
              limit: loc.limit || existing?.limit || '',
            };
          });
          setNumberOfLocations(updated.length);
          setShowLocationForms(true);
          return updated;
        }
        return prevLocations;
      });
    } else if (locations && locations.length === 0) {
      setLocalLocations(prev => {
        if (prev.length > 0) {
          setShowLocationForms(false);
          return [];
        }
        return prev;
      });
    }
  }, [locations]);

  const handleNumberOfLocationsSubmit = () => {
    if (numberOfLocations < 1) {
      alert('Please enter at least 1 location.');
      return;
    }
    
    // Create empty locations based on number
    const newLocations = Array.from({ length: numberOfLocations }, (_, index) => ({
      id: Date.now() + index,
      address: '',
      lat: null,
      lng: null,
      name: `Location ${index + 1}`,
      coverage_type: '',
      limit: '',
    }));
    
    isInternalUpdateRef.current = true;
    setLocalLocations(newLocations);
    setShowLocationForms(true);
    onChange && onChange(newLocations);
  };

  const addLocation = () => {
    const newLocation = {
      id: Date.now(),
      address: '',
      lat: null,
      lng: null,
      name: `Location ${localLocations.length + 1}`,
      coverage_type: '',
      limit: '',
    };
    isInternalUpdateRef.current = true;
    const updated = [...localLocations, newLocation];
    setLocalLocations(updated);
    onChange && onChange(updated);
  };

  const removeLocation = (id) => {
    if (localLocations.length > 1) {
      isInternalUpdateRef.current = true;
      const updated = localLocations.filter(loc => loc.id !== id);
      setLocalLocations(updated);
      onChange && onChange(updated);
    }
  };

  const updateLocation = (id, field, value, lat = null, lng = null) => {
    isInternalUpdateRef.current = true;
    const updated = localLocations.map(loc => {
      if (loc.id === id) {
        const updatedLoc = {
          ...loc,
          [field]: value,
        };
        // Only update lat/lng if they are provided (not undefined)
        // This preserves existing lat/lng when user is just typing
        if (lat !== null && lat !== undefined) {
          updatedLoc.lat = lat;
        }
        if (lng !== null && lng !== undefined) {
          updatedLoc.lng = lng;
        }
        // If address is cleared, clear lat/lng too
        if (field === 'address' && !value) {
          updatedLoc.lat = null;
          updatedLoc.lng = null;
        }
        return updatedLoc;
      }
      return loc;
    });
    setLocalLocations(updated);
    onChange && onChange(updated);
  };

  const handleNext = () => {
    // Validate that all locations have addresses
    const allHaveAddresses = localLocations.every(loc => loc.address && loc.address.trim() !== '');
    
    if (allHaveAddresses && localLocations.length > 0) {
      onChange && onChange(localLocations);
      onNext && onNext(localLocations);
    } else {
      alert('Please provide addresses for all locations before proceeding.');
    }
  };

  if (!showLocationForms) {
    return (
      <div className={`${styles.locationSelection} ${styles.numberOfLocations}`}>
        <div className={styles.header}>
          <h2>Number of Locations</h2>
          <p>How many locations do you want to add for this quote?</p>
        </div>

        <div className={styles.locationsList}>
          <div className={styles.locationCard}>
            <div className="mb-3">
              <label className="form-label">
                Number of Locations <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                className="form-control"
                min="1"
                value={numberOfLocations}
                onChange={(e) => setNumberOfLocations(parseInt(e.target.value) || 1)}
                placeholder="Enter number of locations"
                required
              />
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onBack}
          >
            Back
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleNumberOfLocationsSubmit}
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.locationSelection}>
      <div className={styles.header}>
        <h2>Select Locations</h2>
        <p>Add addresses for each location. Each location will have its own coverage request and underwriting information.</p>
      </div>

      <div className={styles.locationsList}>
        {localLocations.map((location, index) => (
          <div key={location.id} className={styles.locationCard}>
            <div className={styles.locationHeader}>
              <div className={styles.locationTitle}>
                <MdLocationOn size={24} />
                <span>{location.name}</span>
              </div>
              {localLocations.length > 1 && (
                <button
                  type="button"
                  className={styles.removeButton}
                  onClick={() => removeLocation(location.id)}
                  title="Remove location"
                >
                  <MdDelete size={20} />
                </button>
              )}
            </div>

            <div className={styles.locationContent}>
              <div className={styles.addressSection}>
                <AddressAutocomplete
                  label="Address"
                  required
                  value={location.address}
                  onChange={(address, lat, lng) => {
                    updateLocation(location.id, 'address', address, lat, lng);
                  }}
                />
              </div>

              {location.address && location.lat && location.lng && (
                <div className={styles.mapPreview}>
                  <h4>Map Preview</h4>
                  <iframe
                    width="100%"
                    height="300"
                    frameBorder="0"
                    style={{ border: 0, borderRadius: '8px' }}
                    src={`https://www.google.com/maps/embed/v1/place?key=${"AIzaSyCUr63q8HjEq7nEt68isj1x7FM-GOd6Pp4"}&q=${location.lat},${location.lng}&zoom=15`}
                    allowFullScreen
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.footer}>
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={onBack}
        >
          Back
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleNext}
        >
          Continue to Coverage Request
        </button>
      </div>
    </div>
  );
};

export default LocationSelection;

