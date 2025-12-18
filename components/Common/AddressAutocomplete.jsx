import { useState, useEffect, useRef } from 'react';
import styles from './AddressAutocomplete.module.scss';

const AddressAutocomplete = ({
  label,
  required,
  value,
  onChange,
  latField,
  lngField,
  formData,
}) => {
  const [address, setAddress] = useState(value || '');
  const [predictions, setPredictions] = useState([]);
  const [showPredictions, setShowPredictions] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const autocompleteRef = useRef(null);
  const inputRef = useRef(null);
  const googleMapsLoaded = useRef(false);
  const isPlaceSelectionRef = useRef(false);
  const lastSelectedAddressRef = useRef(null);

  useEffect(() => {
    setAddress(value || '');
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
      // Try to initialize immediately
      if (!initializeGoogleMaps()) {
        // If input not ready, try again after a short delay
        setTimeout(() => {
          initializeGoogleMaps();
        }, 100);
      }
      return;
    }

    // Load Google Maps API
    if (typeof window !== 'undefined' && !googleMapsLoaded.current) {
      const apiKey = "AIzaSyCUr63q8HjEq7nEt68isj1x7FM-GOd6Pp4";
      if (!apiKey) {
        console.warn('Google Maps API key not found. Address autocomplete will not work.');
        return;
      }
      
      // Check if script is already in the document
      const existingScript = document.querySelector(`script[src*="maps.googleapis.com"]`);
      if (existingScript) {
        // Script exists, wait for it to load or check if already loaded
        const checkLoaded = setInterval(() => {
          if (window.google && window.google.maps && window.google.maps.places) {
            googleMapsLoaded.current = true;
            clearInterval(checkLoaded);
            initializeGoogleMaps();
          }
        }, 100);
        
        // Stop checking after 5 seconds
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
    // Prevent re-initialization if already set up
    if (autocompleteRef.current) {
      return;
    }
    console.log('inputRef.current', inputRef.current);
    if (inputRef.current && window.google && window.google.maps && window.google.maps.places) {
      console.log('window.google.maps.places', window.google.maps.places);
      try {
        autocompleteRef.current = new window.google.maps.places.Autocomplete(
          inputRef.current,
          { 
            types: ['address'],
            componentRestrictions: { country: [] } // Allow all countries
          }
        );

        autocompleteRef.current.addListener('place_changed', () => {
          const place = autocompleteRef.current.getPlace();

          if (place.geometry) {
            console.log('place', place);
            console.log('place.geometry', place.geometry);
            const fullAddress = place.formatted_address;
            const lat = place.geometry.location.lat();
            const lng = place.geometry.location.lng();
            
            // Set flag BEFORE any input changes can happen
            // This prevents handleInputChange from overwriting the selected address
            isPlaceSelectionRef.current = true;
            lastSelectedAddressRef.current = fullAddress;
            
            console.log('fullAddress', fullAddress);
            setAddress(fullAddress);
            setSelectedLocation({ lat, lng, address: fullAddress });
            
            // Call onChange immediately with the selected address
            onChange && onChange(fullAddress, lat, lng);
            setShowPredictions(false);
            
            // Reset flag after a longer delay to ensure all state updates complete
            setTimeout(() => {
              isPlaceSelectionRef.current = false;
              // Keep the lastSelectedAddressRef for a bit longer to catch any late-firing events
              setTimeout(() => {
                lastSelectedAddressRef.current = null;
              }, 200);
            }, 500);
          }
        });
        
        console.log('Google Places Autocomplete initialized successfully');
      } catch (error) {
        console.error('Error initializing Google Places Autocomplete:', error);
      }
    } else {
      console.warn('Cannot initialize autocomplete - missing dependencies:', {
        hasInput: !!inputRef.current,
        hasGoogle: !!window.google,
        hasMaps: !!(window.google && window.google.maps),
        hasPlaces: !!(window.google && window.google.maps && window.google.maps.places)
      });
    }
  };

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    
    // Skip if this is triggered by a place selection
    if (isPlaceSelectionRef.current) {
      console.log('Skipping handleInputChange - place selection in progress');
      return;
    }
    
    // Also skip if this value matches the last selected address
    // This catches cases where Google Places sets the input value after place_changed
    if (lastSelectedAddressRef.current && newValue === lastSelectedAddressRef.current) {
      console.log('Skipping handleInputChange - matches last selected address');
      return;
    }
    
    setAddress(newValue);
    // Only call onChange with address string when typing (not when place is selected)
    // This allows the parent to update the address field without clearing lat/lng
    if (onChange) {
      // Check if this is a manual type (not from autocomplete selection)
      // We'll pass undefined for lat/lng to indicate it's just typing
      onChange(newValue, undefined, undefined);
    }
    setShowPredictions(newValue.length > 0);
    
    // Clear selected location if user manually edits the address
    if (selectedLocation && newValue !== selectedLocation.address) {
      setSelectedLocation(null);
    }
  };

  return (
    <div className={styles.addressAutocomplete}>
      <label className="form-label">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      <div className={styles.inputWrapper}>
        <input
          ref={inputRef}
          type="text"
          className="form-control"
          value={address}
          onChange={handleInputChange}
          placeholder="Start typing an address..."
          required={required}
        />
      </div>
      
      {/* {selectedLocation && process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY && (
        <div className={styles.mapPreview}>
          <iframe
            width="100%"
            height="300"
            frameBorder="0"
            style={{ border: 0 }}
            src={`https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=${selectedLocation.lat},${selectedLocation.lng}&zoom=15`}
            allowFullScreen
          />
        </div>
      )} */}
    </div>
  );
};

export default AddressAutocomplete;

