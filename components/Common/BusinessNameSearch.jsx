import { useState, useEffect, useRef } from 'react';
import styles from './AddressAutocomplete.module.scss';

const BusinessNameSearch = ({
  label,
  required,
  value,
  onChange,
}) => {
  const [businessName, setBusinessName] = useState(value || '');
  const [predictions, setPredictions] = useState([]);
  const [showPredictions, setShowPredictions] = useState(false);
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const autocompleteRef = useRef(null);
  const inputRef = useRef(null);
  const googleMapsLoaded = useRef(false);
  const isPlaceSelectionRef = useRef(false);
  const lastSelectedBusinessRef = useRef(null);
  const serviceRef = useRef(null);
  const isInternalUpdateRef = useRef(false);
  const expectedValueRef = useRef(null);

  useEffect(() => {
    // Only update from prop if it's not an internal update and value actually changed
    if (!isInternalUpdateRef.current) {
      if (value !== undefined && value !== businessName) {
        setBusinessName(value || '');
      }
    } else {
      // Reset the flag after a short delay
      setTimeout(() => {
        isInternalUpdateRef.current = false;
      }, 100);
    }
  }, [value]);

  useEffect(() => {
    const initializeGoogleMaps = () => {
      if (inputRef.current && window.google && window.google.maps && window.google.maps.places) {
        initAutocomplete();
        return true;
      }
      return false;
    };

    // Check if Google Maps is already loaded
    if (typeof window !== 'undefined' && window.google && window.google.maps && window.google.maps.places) {
      googleMapsLoaded.current = true;
      if (!initializeGoogleMaps()) {
        setTimeout(() => {
          initializeGoogleMaps();
        }, 100);
      }
      return;
    }

    // Load Google Maps API
    if (typeof window !== 'undefined' && !googleMapsLoaded.current) {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "AIzaSyCUr63q8HjEq7nEt68isj1x7FM-GOd6Pp4";
      if (!apiKey) {
        console.warn('Google Maps API key not found. Business name search will not work.');
        return;
      }
      
      const existingScript = document.querySelector(`script[src*="maps.googleapis.com"]`);
      if (existingScript) {
        const checkLoaded = setInterval(() => {
          if (window.google && window.google.maps && window.google.maps.places) {
            googleMapsLoaded.current = true;
            clearInterval(checkLoaded);
            initializeGoogleMaps();
          }
        }, 100);
        setTimeout(() => clearInterval(checkLoaded), 5000);
        return;
      }
      
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        googleMapsLoaded.current = true;
        initializeGoogleMaps();
      };
      script.onerror = () => {
        console.error('Failed to load Google Maps API');
      };
      document.head.appendChild(script);
    }
  }, []);

  const initAutocomplete = () => {
    if (autocompleteRef.current) {
      return;
    }
    
    if (inputRef.current && window.google && window.google.maps && window.google.maps.places) {
      try {
        // Use Autocomplete for establishments (businesses)
        autocompleteRef.current = new window.google.maps.places.Autocomplete(
          inputRef.current,
          { 
            types: ['establishment'],
            componentRestrictions: { country: [] }
          }
        );

        autocompleteRef.current.addListener('place_changed', () => {
          const place = autocompleteRef.current.getPlace();

          if (place) {
            const name = place.name || place.formatted_address;
            
            // Set flags IMMEDIATELY to prevent any input events from interfering
            isPlaceSelectionRef.current = true;
            isInternalUpdateRef.current = true;
            lastSelectedBusinessRef.current = name;
            expectedValueRef.current = name;
            
            // Update state immediately
            setBusinessName(name);
            setSelectedBusiness({ name, place });
            onChange && onChange(name, place);
            setShowPredictions(false);
            
            // Also set the input value directly to ensure it matches
            if (inputRef.current) {
              inputRef.current.value = name;
            }
            
            // Keep the flag set longer to prevent any delayed input events from Google
            setTimeout(() => {
              isPlaceSelectionRef.current = false;
              setTimeout(() => {
                lastSelectedBusinessRef.current = null;
                expectedValueRef.current = null;
              }, 500);
            }, 1500);
          }
        });
        
        // Initialize Places Service for text search
        if (!serviceRef.current) {
          serviceRef.current = new window.google.maps.places.PlacesService(
            document.createElement('div')
          );
        }
      } catch (error) {
        console.error('Error initializing Google Places Autocomplete:', error);
      }
    }
  };

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    
    // Skip if this is triggered by a place selection
    if (isPlaceSelectionRef.current) {
      // Restore the expected value if it doesn't match
      if (expectedValueRef.current && newValue !== expectedValueRef.current && inputRef.current) {
        inputRef.current.value = expectedValueRef.current;
        setBusinessName(expectedValueRef.current);
      }
      return;
    }
    
    // Skip if this value matches the last selected business (from autocomplete)
    if (lastSelectedBusinessRef.current && newValue === lastSelectedBusinessRef.current) {
      return;
    }
    
    // Skip if this value matches the expected value (from a recent selection)
    if (expectedValueRef.current && newValue === expectedValueRef.current) {
      return;
    }
    
    // Skip if this value matches the currently selected business name
    if (selectedBusiness && newValue === selectedBusiness.name) {
      return;
    }
    
    setBusinessName(newValue);
    onChange && onChange(newValue);
    setShowPredictions(newValue.length > 0);
    
    if (selectedBusiness && newValue !== selectedBusiness.name) {
      setSelectedBusiness(null);
    }

    // Perform text search for businesses
    if (newValue.length > 2 && serviceRef.current) {
      const request = {
        query: newValue,
        type: 'establishment',
        fields: ['name', 'formatted_address', 'place_id', 'geometry']
      };

      serviceRef.current.textSearch(request, (results, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
          setPredictions(results.slice(0, 5));
          setShowPredictions(true);
        } else {
          setPredictions([]);
          setShowPredictions(false);
        }
      });
    } else {
      setPredictions([]);
      setShowPredictions(false);
    }
  };

  const handlePredictionClick = (prediction) => {
    const name = prediction.name || prediction.formatted_address;
    
    // Set flags to prevent input events from interfering
    isPlaceSelectionRef.current = true;
    isInternalUpdateRef.current = true;
    lastSelectedBusinessRef.current = name;
    expectedValueRef.current = name;
    
    setBusinessName(name);
    setSelectedBusiness({ name, place: prediction });
    onChange && onChange(name, prediction);
    setShowPredictions(false);
    setPredictions([]);
    
    // Also set the input value directly to ensure it matches
    if (inputRef.current) {
      inputRef.current.value = name;
    }
    
    // Keep the flag set for a bit to prevent any delayed input events
    setTimeout(() => {
      isPlaceSelectionRef.current = false;
      setTimeout(() => {
        lastSelectedBusinessRef.current = null;
        expectedValueRef.current = null;
      }, 500);
    }, 1500);
  };

  return (
    <div className={styles.addressAutocomplete}>
      <label className="form-label">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      <div className={styles.inputWrapper} style={{ position: 'relative' }}>
        <input
          ref={inputRef}
          type="text"
          className="form-control"
          value={businessName}
          onChange={handleInputChange}
          placeholder="Search for a business name..."
          required={required}
        />
        {showPredictions && predictions.length > 0 && (
          <div className={styles.predictions} style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            backgroundColor: 'white',
            border: '1px solid #ddd',
            borderRadius: '4px',
            maxHeight: '200px',
            overflowY: 'auto',
            zIndex: 1000,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            {predictions.map((prediction, index) => (
              <div
                key={prediction.place_id || index}
                onClick={() => handlePredictionClick(prediction)}
                style={{
                  padding: '10px',
                  cursor: 'pointer',
                  borderBottom: index < predictions.length - 1 ? '1px solid #eee' : 'none'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f5f5f5'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
              >
                <div style={{ fontWeight: 'bold' }}>{prediction.name}</div>
                {prediction.formatted_address && (
                  <div style={{ fontSize: '0.9em', color: '#666' }}>{prediction.formatted_address}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BusinessNameSearch;

