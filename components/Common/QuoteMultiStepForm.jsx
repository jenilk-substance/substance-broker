import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { MdArrowBack, MdCheck, MdArrowForward, MdLocationOn } from 'react-icons/md';
import CommonForm from './CommonForm';
import LocationSelection from './LocationSelection';
import { setQuoteLocations } from '../../store/actions/quoteActions';
import styles from './QuoteMultiStepForm.module.scss';

const QUOTE_SECTIONS = [
  { id: 'coverage_request', label: 'Coverage Request', description: 'Specify coverage lines and limits', step: 1 },
  { id: 'underwriting_info', label: 'Underwriting Information', description: 'Property and risk details', step: 2 },
];

const QuoteMultiStepForm = ({
  quoteId,
  currentSection,
  sectionsConfig = {},
  formData: initialFormData = {},
  onSubmit,
  onSectionChange,
  onAutoSave,
  onSubmitQuote,
  autoSaveInterval = 30000, // 30 seconds
}) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { quoteLocations } = useSelector((state) => state.quote);
  
  const [localFormData, setLocalFormData] = useState(initialFormData);
  
  // Get locations from Redux state first, then fallback to initialFormData
  const getLocationsFromRedux = () => {
    if (quoteId) {
      // Try multiple formats of quoteId to handle string/number mismatch
      const quoteIdStr = String(quoteId);
      const locations = quoteLocations[quoteIdStr] || quoteLocations[quoteId] || quoteLocations[Number(quoteId)];
      if (locations && Array.isArray(locations) && locations.length > 0) {
        return locations;
      }
    }
    if (initialFormData.locations && Array.isArray(initialFormData.locations) && initialFormData.locations.length > 0) {
      return initialFormData.locations;
    }
    return [];
  };
  
  const [locations, setLocations] = useState(getLocationsFromRedux);

  // Sync locations from Redux state - this is critical for building dynamic sections
  const locationsRef = useRef(locations);
  useEffect(() => {
    locationsRef.current = locations;
  }, [locations]);

  useEffect(() => {
    const reduxLocations = getLocationsFromRedux();
    if (reduxLocations.length > 0) {
      const currentLocationsStr = JSON.stringify(locationsRef.current);
      const newLocationsStr = JSON.stringify(reduxLocations);
      if (currentLocationsStr !== newLocationsStr) {
        setLocations(reduxLocations);
        // Also update localFormData to keep it in sync
        setLocalFormData(prev => ({
          ...prev,
          locations: reduxLocations,
        }));
        
        // Pre-populate coverage_request sections for all locations when locations are loaded
        reduxLocations.forEach((location, locationIndex) => {
          if (location.coverage_type && location.limit) {
            const sectionKey = `location_${locationIndex}_coverage_request`;
            setLocalFormData(prevData => {
              const existingData = prevData[sectionKey] || {};
              const existingLimits = existingData.requested_limits || [];
              
              // Only pre-populate if there's no existing data with content
              if (!existingLimits || existingLimits.length === 0) {
                // Check if server has data for this section with actual content
                const serverData = initialFormData && initialFormData[sectionKey];
                const serverLimits = serverData?.requested_limits;
                const hasServerData = serverLimits && Array.isArray(serverLimits) && serverLimits.length > 0;
                
                // Pre-populate if server has no data or empty array (even if serverData exists but requested_limits is empty)
                if (!hasServerData) {
                  const requestedLimits = [{
                    id: Date.now() + locationIndex, // Ensure unique IDs
                    coverage_type: location.coverage_type,
                    limit: location.limit,
                  }];
                  
                  return {
                    ...prevData,
                    [sectionKey]: {
                      ...existingData,
                      requested_limits: requestedLimits,
                    },
                  };
                }
              }
              return prevData;
            });
          }
        });
      }
    } else if (locationsRef.current.length > 0) {
      // Check if locations exist in Redux with any format of quoteId
      const quoteIdStr = String(quoteId);
      const hasLocationsInRedux = quoteLocations[quoteIdStr] || quoteLocations[quoteId] || quoteLocations[Number(quoteId)];
      if (!hasLocationsInRedux) {
        // If we have locations in state but not in Redux, clear them
        // This handles the case when quote changes
        setLocations([]);
      }
    }
  }, [quoteLocations, quoteId, initialFormData]);
  const [completedSections, setCompletedSections] = useState([]);
  const autoSaveTimerRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const lastSaveRef = useRef({});

  // Get quote metadata from sessionStorage
  const [quoteMetadata, setQuoteMetadata] = useState(null);
  useEffect(() => {
    if (quoteId && typeof window !== 'undefined') {
      const metadataStr = sessionStorage.getItem(`quote_${quoteId}_metadata`);
      if (metadataStr) {
        try {
          const metadata = JSON.parse(metadataStr);
          setQuoteMetadata(metadata);
        } catch (e) {
          console.error('Error parsing quote metadata:', e);
        }
      }
    }
  }, [quoteId]);

  // Parse current section to determine if it's location selection or location-based section
  const isLocationSelection = currentSection === 'locations' || !currentSection;
  const isLiabilitySection = currentSection === 'liability_coverage_request';
  const locationSectionMatch = currentSection?.match(/^location_(\d+)_(.+)$/);
  const currentLocationIndex = locationSectionMatch ? parseInt(locationSectionMatch[1]) : null;
  const currentLocationSection = locationSectionMatch ? locationSectionMatch[2] : null;

  // Build all sections dynamically based on locations and coverage selection
  const buildAllSections = () => {
    const allSections = [];
    
    if (!quoteMetadata) {
      // Fallback to old behavior if no metadata
      allSections.push({
        id: 'locations',
        label: 'Location Selection',
        description: 'Add locations for this quote',
        step: 0,
        type: 'location_selection',
      });

      locations.forEach((location, locationIndex) => {
        QUOTE_SECTIONS.forEach(section => {
          allSections.push({
            id: `location_${locationIndex}_${section.id}`,
            label: `${location.name || `Location ${locationIndex + 1}`} - ${section.label}`,
            description: section.description,
            step: allSections.length,
            locationIndex,
            sectionId: section.id,
            type: 'location_section',
          });
        });
      });
      return allSections;
    }

    const { hasLiability, hasProperty } = quoteMetadata;

    // If only liability, show liability tab only
    if (hasLiability && !hasProperty) {
      allSections.push({
        id: 'liability_coverage_request',
        label: 'Liability Coverage Request',
        description: 'Specify liability coverage lines and limits',
        step: 0,
        type: 'liability_section',
      });
      return allSections;
    }

    // If property is selected, show location selection first
    if (hasProperty) {
      allSections.push({
        id: 'locations',
        label: 'Location Selection',
        description: 'Add locations for this quote',
        step: 0,
        type: 'location_selection',
      });

      // Add liability tab if both are selected
      if (hasLiability) {
        allSections.push({
          id: 'liability_coverage_request',
          label: 'Liability Coverage Request',
          description: 'Specify liability coverage lines and limits',
          step: allSections.length,
          type: 'liability_section',
        });
      }

      // For each location, add coverage_request and underwriting_info
      locations.forEach((location, locationIndex) => {
        QUOTE_SECTIONS.forEach(section => {
          allSections.push({
            id: `location_${locationIndex}_${section.id}`,
            label: `${location.name || `Location ${locationIndex + 1}`} - ${section.label}`,
            description: section.description,
            step: allSections.length,
            locationIndex,
            sectionId: section.id,
            type: 'location_section',
          });
        });
      });
    }

    return allSections;
  };

  const allSections = buildAllSections();
  const currentSectionIndex = allSections.findIndex(s => s.id === currentSection || (isLocationSelection && s.id === 'locations'));
  const currentSectionData = allSections[currentSectionIndex] || allSections[0];
  
  // Get section config based on current section type
  let sectionConfig = { fields: [] };
  if (isLocationSelection) {
    sectionConfig = { title: 'Location Selection', subtitle: 'Add one or more locations' };
  } else if (isLiabilitySection) {
    sectionConfig = sectionsConfig['liability_coverage_request'] || { fields: [] };
  } else if (currentLocationSection) {
    sectionConfig = sectionsConfig[currentLocationSection] || { fields: [] };
  } else {
    sectionConfig = sectionsConfig[currentSection] || { fields: [] };
  }

  // Track last quote ID to reset initialization when quote changes
  const lastQuoteIdRef = useRef(quoteId);
  const isInitializedRef = useRef(false);

  // Reset initialization when quote changes
  useEffect(() => {
    if (quoteId !== lastQuoteIdRef.current) {
      lastQuoteIdRef.current = quoteId;
      isInitializedRef.current = false;
    }
  }, [quoteId]);

  // Initialize form data from props when it changes (e.g., when quote is loaded from backend)
  useEffect(() => {
    if (initialFormData && Object.keys(initialFormData).length > 0) {
      setLocalFormData(prevData => {
        // Check if we have meaningful data (not just empty objects)
        const hasData = Object.keys(initialFormData).some(key => {
          const value = initialFormData[key];
          if (Array.isArray(value)) return value.length > 0;
          if (typeof value === 'object' && value !== null) return Object.keys(value).length > 0;
          return value !== undefined && value !== null && value !== '';
        });
        
        // On first load for this quote with actual data, use initialFormData directly
        if (!isInitializedRef.current && hasData) {
          isInitializedRef.current = true;
          // Deep clone to avoid reference issues
          const cloned = {};
          Object.keys(initialFormData).forEach(key => {
            if (Array.isArray(initialFormData[key])) {
              cloned[key] = JSON.parse(JSON.stringify(initialFormData[key]));
            } else if (typeof initialFormData[key] === 'object' && initialFormData[key] !== null) {
              cloned[key] = JSON.parse(JSON.stringify(initialFormData[key]));
            } else {
              cloned[key] = initialFormData[key];
            }
          });
          return cloned;
        }
        
        // After initialization, only update if we have new data that's different
        if (isInitializedRef.current) {
          const hasNewData = Object.keys(initialFormData).some(sectionName => {
            const newSectionData = initialFormData[sectionName];
            const currentSectionData = prevData[sectionName];
            
            if (!currentSectionData && newSectionData) {
              // Check if newSectionData has actual content
              if (Array.isArray(newSectionData)) return newSectionData.length > 0;
              if (typeof newSectionData === 'object' && newSectionData !== null) {
                return Object.keys(newSectionData).length > 0;
              }
              return newSectionData !== undefined && newSectionData !== null && newSectionData !== '';
            }
            if (JSON.stringify(currentSectionData) !== JSON.stringify(newSectionData)) return true;
            return false;
          });
          
          if (hasNewData) {
            const merged = { ...prevData };
            Object.keys(initialFormData).forEach(sectionName => {
              if (initialFormData[sectionName] && typeof initialFormData[sectionName] === 'object') {
                // For arrays, replace entirely (like warehouse_locations, requested_limits)
                if (Array.isArray(initialFormData[sectionName])) {
                  merged[sectionName] = JSON.parse(JSON.stringify(initialFormData[sectionName]));
                } else {
                  // For objects, merge to preserve any local changes
                  merged[sectionName] = { ...(merged[sectionName] || {}), ...initialFormData[sectionName] };
                }
              }
            });
            return merged;
          }
        }
        
        return prevData;
      });
    }
  }, [initialFormData]);

  // Sync form data when section changes to ensure current section has latest data from server
  const lastSectionRef = useRef(currentSection);
  useEffect(() => {
    // Only update when section actually changes, not when initialFormData changes
    if (currentSection !== lastSectionRef.current) {
      lastSectionRef.current = currentSection;
      
      // If entering a coverage_request section, pre-populate requested_limits from location data
      if (currentLocationSection === 'coverage_request' && currentLocationIndex !== null && locations[currentLocationIndex]) {
        const location = locations[currentLocationIndex];
        setLocalFormData(prevData => {
          const sectionKey = `location_${currentLocationIndex}_coverage_request`;
          const existingData = prevData[sectionKey] || {};
          
          // Check if we have saved data from server with actual content
          const serverData = initialFormData && initialFormData[sectionKey];
          const serverLimits = serverData?.requested_limits;
          const hasServerData = serverLimits && Array.isArray(serverLimits) && serverLimits.length > 0;
          
          // Check if we have existing local data with content
          const existingLimits = existingData.requested_limits || [];
          const hasExistingData = existingLimits.length > 0;
          
          // If we have server data with content, use that
          if (hasServerData) {
            const initialDataClone = JSON.parse(JSON.stringify(serverData));
            return {
              ...prevData,
              [sectionKey]: initialDataClone,
            };
          }
          
          // If we have existing local data with content, keep it
          if (hasExistingData) {
            return prevData;
          }
          
          // Pre-populate from location data if available (even if server data exists but is empty)
          if (location.coverage_type && location.limit) {
            const requestedLimits = [{
              id: Date.now(),
              coverage_type: location.coverage_type,
              limit: location.limit,
            }];
            
            return {
              ...prevData,
              [sectionKey]: {
                ...existingData,
                requested_limits: requestedLimits,
              },
            };
          }
          
          // If no location data, check if server has empty data structure
          if (serverData) {
            const initialDataClone = JSON.parse(JSON.stringify(serverData));
            return {
              ...prevData,
              [sectionKey]: initialDataClone,
            };
          }
          
          return prevData;
        });
      } else if (initialFormData && initialFormData[currentSection]) {
        // For other sections, use data from server
        setLocalFormData(prevData => {
          const currentSectionData = initialFormData[currentSection];
          const initialDataClone = Array.isArray(currentSectionData)
            ? JSON.parse(JSON.stringify(currentSectionData))
            : JSON.parse(JSON.stringify(currentSectionData));
          return {
            ...prevData,
            [currentSection]: initialDataClone,
          };
        });
      }
    }
  }, [currentSection, initialFormData, currentLocationSection, currentLocationIndex, locations]);

  useEffect(() => {
    if (quoteId && currentSection) {
      // Set up auto-save timer
      autoSaveTimerRef.current = setInterval(() => {
        const sectionData = localFormData[currentSection] || {};
        if (Object.keys(sectionData).length > 0) {
          const dataString = JSON.stringify(sectionData);
          const lastSaveString = JSON.stringify(lastSaveRef.current[currentSection] || {});
          
          // Only auto-save if data has changed
          if (dataString !== lastSaveString) {
            onAutoSave && onAutoSave(quoteId, currentSection, sectionData);
            lastSaveRef.current[currentSection] = sectionData;
          }
        }
      }, autoSaveInterval);

      return () => {
        if (autoSaveTimerRef.current) {
          clearInterval(autoSaveTimerRef.current);
        }
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }
      };
    }
  }, [quoteId, currentSection, localFormData, autoSaveInterval, onAutoSave]);

  const handleLocationChange = (updatedLocations) => {
    setLocations(updatedLocations);
    // Save to Redux state - ensure quoteId is a string
    if (quoteId) {
      dispatch(setQuoteLocations(String(quoteId), updatedLocations));
    }
    setLocalFormData(prev => ({
      ...prev,
      locations: updatedLocations,
    }));
  };

  const handleLocationNext = (updatedLocations) => {
    setLocations(updatedLocations);
    // Navigate based on coverage selection
    if (quoteMetadata) {
      const { hasLiability, hasProperty } = quoteMetadata;
      
      if (hasLiability && hasProperty && updatedLocations.length > 0) {
        // Both selected - go to liability first, then locations
        onSectionChange && onSectionChange('liability_coverage_request');
        router.push(`/quotes/${quoteId}/liability_coverage_request`);
      } else if (hasProperty && updatedLocations.length > 0) {
        // Only property - go to first location's first section
        const firstSection = `location_0_${QUOTE_SECTIONS[0].id}`;
        onSectionChange && onSectionChange(firstSection);
        router.push(`/quotes/${quoteId}/${firstSection}`);
      }
    } else if (updatedLocations.length > 0) {
      // Fallback to old behavior
      const firstSection = `location_0_${QUOTE_SECTIONS[0].id}`;
      onSectionChange && onSectionChange(firstSection);
      router.push(`/quotes/${quoteId}/${firstSection}`);
    }
  };

  const handleChangeInput = (name, value) => {
    const sectionKey = isLiabilitySection
      ? 'liability_coverage_request'
      : currentLocationSection 
      ? `location_${currentLocationIndex}_${currentLocationSection}`
      : currentSection;
    
    const newData = {
      ...localFormData,
      [sectionKey]: {
        ...(localFormData[sectionKey] || {}),
        [name]: value,
      },
    };
    setLocalFormData(newData);
    
    // Trigger auto-save on field change (debounced)
    if (quoteId) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        const sectionData = newData[sectionKey] || {};
        onAutoSave && onAutoSave(quoteId, sectionKey, sectionData);
        lastSaveRef.current[sectionKey] = sectionData;
      }, 2000); // 2 second debounce
    }
  };

  const handleChangeSelect = (name, value) => {
    handleChangeInput(name, value);
  };

  const handleChangeCheckbox = (name, checked) => {
    handleChangeInput(name, checked);
  };

  const handleChangeArray = (name, value) => {
    const sectionKey = isLiabilitySection
      ? 'liability_coverage_request'
      : currentLocationSection 
      ? `location_${currentLocationIndex}_${currentLocationSection}`
      : currentSection;
    
    const newData = {
      ...localFormData,
      [sectionKey]: {
        ...(localFormData[sectionKey] || {}),
        [name]: value,
      },
    };
    setLocalFormData(newData);
    
    if (quoteId) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        const sectionData = newData[sectionKey] || {};
        onAutoSave && onAutoSave(quoteId, sectionKey, sectionData);
        lastSaveRef.current[sectionKey] = sectionData;
      }, 2000);
    }
  };

  const handleChangeDynamicList = (name, value) => {
    handleChangeArray(name, value);
  };

  const handleSaveDraft = () => {
    if (isLocationSelection) {
      // Save locations
      if (quoteId && locations.length > 0) {
        onAutoSave && onAutoSave(quoteId, 'locations', { locations });
      }
    } else {
      const sectionKey = isLiabilitySection
        ? 'liability_coverage_request'
        : currentLocationSection 
        ? `location_${currentLocationIndex}_${currentLocationSection}`
        : currentSection;
      const sectionData = localFormData[sectionKey] || {};
      if (quoteId && Object.keys(sectionData).length > 0) {
        onAutoSave && onAutoSave(quoteId, sectionKey, sectionData);
      }
    }
  };

  const handleSubmit = (data, permissions) => {
    if (isLocationSelection) {
      // Locations are handled by handleLocationNext
      return;
    }
    
    const sectionKey = isLiabilitySection
      ? 'liability_coverage_request'
      : currentLocationSection 
      ? `location_${currentLocationIndex}_${currentLocationSection}`
      : currentSection;
    const sectionData = localFormData[sectionKey] || {};
    onSubmit && onSubmit(quoteId, sectionKey, sectionData);
    
    // Mark section as completed
    if (!completedSections.includes(sectionKey)) {
      setCompletedSections([...completedSections, sectionKey]);
    }
  };

  const handleNext = () => {
    if (currentSectionIndex < allSections.length - 1) {
      const nextSection = allSections[currentSectionIndex + 1];
      onSectionChange && onSectionChange(nextSection.id);
      router.push(`/quotes/${quoteId}/${nextSection.id}`);
    }
  };

  const handleBack = () => {
    if (currentSectionIndex > 0) {
      const prevSection = allSections[currentSectionIndex - 1];
      onSectionChange && onSectionChange(prevSection.id);
      router.push(`/quotes/${quoteId}/${prevSection.id}`);
    } else {
      router.push('/quotes');
    }
  };

  const isSectionCompleted = (sectionId) => {
    return completedSections.includes(sectionId);
  };

  const getSectionStatus = (section, index) => {
    const sectionId = section.id || section;
    if (sectionId === currentSection || (isLocationSelection && sectionId === 'locations')) return 'active';
    if (isSectionCompleted(sectionId)) return 'completed';
    if (index < currentSectionIndex) return 'completed';
    return 'pending';
  };

  // Get current location data for display
  const getCurrentLocationData = () => {
    if (currentLocationIndex !== null && locations[currentLocationIndex]) {
      return locations[currentLocationIndex];
    }
    return null;
  };

  // Get form data for current location section
  const getCurrentFormData = () => {
    if (isLocationSelection) {
      return { locations };
    }
    if (isLiabilitySection) {
      return localFormData['liability_coverage_request'] || {};
    }
    const sectionKey = currentLocationSection 
      ? `location_${currentLocationIndex}_${currentLocationSection}`
      : currentSection;
    return localFormData[sectionKey] || {};
  };

  const currentLocation = getCurrentLocationData();

  // Get sections for current location
  const getCurrentLocationSections = () => {
    if (currentLocationIndex === null) return [];
    return QUOTE_SECTIONS.map((section, index) => {
      const sectionId = `location_${currentLocationIndex}_${section.id}`;
      const sectionData = allSections.find(s => s.id === sectionId);
      const sectionIndex = sectionData ? allSections.findIndex(s => s.id === sectionId) : -1;
      const status = sectionIndex >= 0 ? getSectionStatus(sectionData, sectionIndex) : 'pending';
      return {
        ...section,
        sectionId,
        status,
        isActive: currentSection === sectionId,
      };
    });
  };

  const currentLocationSections = getCurrentLocationSections();

  // Get section status for a specific location
  const getLocationSectionStatus = (locationIndex, sectionId) => {
    const fullSectionId = `location_${locationIndex}_${sectionId}`;
    const sectionIndex = allSections.findIndex(s => s.id === fullSectionId);
    if (sectionIndex === -1) return 'pending';
    const section = allSections[sectionIndex];
    return getSectionStatus(section, sectionIndex);
  };

  // Handle location tab click
  const handleLocationTabClick = (locationIndex) => {
    if (locationIndex === currentLocationIndex) return;
    
    // Navigate to first section of the selected location
    const firstSection = `location_${locationIndex}_${QUOTE_SECTIONS[0].id}`;
    onSectionChange && onSectionChange(firstSection);
    router.push(`/quotes/${quoteId}/${firstSection}`);
  };

  return (
    <div className={styles.quoteFormContainer}>
      {/* Quote Header */}
      <div className={styles.quoteHeader}>
        <div className={styles.quoteHeaderContent}>
          <div className={styles.quoteHeaderLeft}>
            <h1 className={styles.quoteTitle}>
              New Quote
            </h1>
            <p className={styles.quoteSubtitle}>
              {isLocationSelection 
                ? 'Add locations for this quote' 
                : currentLocation 
                  ? `Editing ${currentLocation.name || `Location ${currentLocationIndex + 1}`}`
                  : 'Complete all sections to submit your quote'}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs - Liability and/or Location Tabs */}
      {!isLocationSelection && (
        <div className={styles.locationTabsContainer}>
          <div className={styles.locationTabs}>
            {/* Liability Tab */}
            {quoteMetadata?.hasLiability && (
              <button
                type="button"
                className={`${styles.locationTab} ${isLiabilitySection ? styles.active : ''}`}
                onClick={() => {
                  onSectionChange && onSectionChange('liability_coverage_request');
                  router.push(`/quotes/${quoteId}/liability_coverage_request`);
                }}
              >
                <div className={styles.locationTabContent}>
                  <div className={styles.locationTabHeader}>
                    <span className={styles.locationTabName}>Liability</span>
                    {isSectionCompleted('liability_coverage_request') && (
                      <MdCheck size={18} className={styles.locationTabCheck} />
                    )}
                  </div>
                  <div className={styles.locationTabAddress}>Coverage Request</div>
                </div>
              </button>
            )}
            
            {/* Location Tabs */}
            {locations.length > 0 && locations.map((location, index) => {
              const isActive = currentLocationIndex === index;
              
              // Check if all sections for this location are completed
              const locationSections = QUOTE_SECTIONS.map(section => {
                const sectionId = `location_${index}_${section.id}`;
                return getLocationSectionStatus(index, section.id);
              });
              const allCompleted = locationSections.every(status => status === 'completed');
              
              return (
                <button
                  key={location.id || `location_${index}`}
                  type="button"
                  className={`${styles.locationTab} ${isActive ? styles.active : ''}`}
                  onClick={() => handleLocationTabClick(index)}
                >
                  <div className={styles.locationTabContent}>
                    <div className={styles.locationTabHeader}>
                      <MdLocationOn size={20} />
                      <span className={styles.locationTabName}>
                        {location.name || `Location ${index + 1}`}
                      </span>
                      {allCompleted && (
                        <MdCheck size={18} className={styles.locationTabCheck} />
                      )}
                    </div>
                    <div className={styles.locationTabAddress}>
                      {location.address || 'No address'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className={`${styles.formContent} ${isLocationSelection || isLiabilitySection ? styles.fullWidth : ''}`}>
        {/* Left Sidebar - Location Info and Sections Navigation */}
        {!isLocationSelection && currentLocationIndex !== null && currentLocation && (
          <div className={styles.sectionsSidebar}>
            {/* Current Location Info */}
            <div className={styles.currentLocationInfo}>
              <div className={styles.locationInfoHeader}>
                <MdLocationOn size={24} />
                <h3 className={styles.locationInfoTitle}>
                  {currentLocation.name || `Location ${currentLocationIndex + 1}`}
                </h3>
              </div>
              <div className={styles.locationInfoAddress}>
                {currentLocation.address || 'No address set'}
              </div>
              {currentLocation.coverage_type && currentLocation.limit && (
                <div className={styles.locationInfoDetails}>
                  <span><strong>Coverage:</strong> {currentLocation.coverage_type}</span>
                  <span><strong>Limit:</strong> {currentLocation.limit}</span>
                </div>
              )}
            </div>

            {/* Sections Tracker for Current Location */}
            <div className={styles.sectionsTracker}>
              <h4 className={styles.sectionsTrackerTitle}>Sections Progress</h4>
              <div className={styles.sectionsList}>
                {currentLocationSections.map((section, index) => (
                  <div
                    key={section.id}
                    className={`${styles.sectionNavItem} ${section.isActive ? styles.active : ''} ${styles[section.status]}`}
                    onClick={() => {
                      onSectionChange && onSectionChange(section.sectionId);
                      router.push(`/quotes/${quoteId}/${section.sectionId}`);
                    }}
                  >
                    <div className={styles.sectionNavIcon}>
                      {section.status === 'completed' ? (
                        <MdCheck size={20} />
                      ) : (
                        <span className={styles.sectionNumber}>{index + 1}</span>
                      )}
                    </div>
                    <div className={styles.sectionNavContent}>
                      <span className={styles.sectionNavLabel}>{section.label}</span>
                      <span className={styles.sectionNavDescription}>{section.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Right Content - Form */}
        <div className={styles.formSection}>
          {isLocationSelection ? (
            <LocationSelection
              locations={locations}
              onChange={handleLocationChange}
              onNext={handleLocationNext}
              onBack={() => router.push('/quotes')}
            />
          ) : (
            <>
              <div className={styles.sectionHeader}>
                <h2>{currentSectionData?.label || sectionConfig.title || 'Section'}</h2>
                <p>{sectionConfig.subtitle || currentSectionData?.description || ''}</p>
              </div>
              <div className={styles.formContentWrapper}>
                <CommonForm
                  config={sectionConfig}
                  onSubmit={handleSubmit}
                  formData={getCurrentFormData()}
                  handleChangeInput={handleChangeInput}
                  handleChangeSelect={handleChangeSelect}
                  handleChangeCheckbox={handleChangeCheckbox}
                  handleChangeArray={handleChangeArray}
                  handleChangeDynamicList={handleChangeDynamicList}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Sticky Save/Next Bar */}
      <div className={styles.stickyBar}>
        <div className={styles.stickyBarContent}>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={handleBack}
          >
            <MdArrowBack />
            <span>Back</span>
          </button>
          <div className={styles.stickyBarActions}>
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={handleSaveDraft}
            >
              Save Draft
            </button>
            {!isLocationSelection && currentLocationIndex !== null && (
              <>
                {currentLocationIndex < locations.length - 1 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      const sectionKey = currentLocationSection 
                        ? `location_${currentLocationIndex}_${currentLocationSection}`
                        : currentSection;
                      const sectionData = localFormData[sectionKey] || {};
                      handleSubmit(sectionData);
                      
                      // Move to next location's coverage request
                      const nextLocationIndex = currentLocationIndex + 1;
                      const nextSection = `location_${nextLocationIndex}_coverage_request`;
                      onSectionChange && onSectionChange(nextSection);
                      router.push(`/quotes/${quoteId}/${nextSection}`);
                    }}
                  >
                    <span>Move to Location {currentLocationIndex + 2}</span>
                    <MdArrowForward />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      const sectionKey = currentLocationSection 
                        ? `location_${currentLocationIndex}_${currentLocationSection}`
                        : currentSection;
                      const sectionData = localFormData[sectionKey] || {};
                      handleSubmit(sectionData);
                      
                      // Last location - submit quote
                      if (onSubmitQuote) {
                        onSubmitQuote(quoteId);
                      } else {
                        router.push('/quotes');
                      }
                    }}
                  >
                    <span>Submit Quote</span>
                    <MdArrowForward />
                  </button>
                )}
              </>
            )}
            {isLocationSelection && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  handleLocationNext(locations);
                }}
              >
                <span>Continue to Coverage Request</span>
                <MdArrowForward />
              </button>
            )}
            {!isLocationSelection && currentLocationIndex === null && !isLiabilitySection && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const sectionKey = currentSection;
                  const sectionData = localFormData[sectionKey] || {};
                  handleSubmit(sectionData);
                  if (currentSectionIndex < allSections.length - 1) {
                    handleNext();
                  } else {
                    if (onSubmitQuote) {
                      onSubmitQuote(quoteId);
                    } else {
                      router.push('/quotes');
                    }
                  }
                }}
              >
                <span>
                  {currentSectionIndex === allSections.length - 1 
                    ? 'Submit Quote' 
                    : `Next Section`}
                </span>
                <MdArrowForward />
              </button>
            )}
            {isLiabilitySection && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const sectionKey = 'liability_coverage_request';
                  const sectionData = localFormData[sectionKey] || {};
                  handleSubmit(sectionData);
                  
                  // Navigate to next section
                  if (quoteMetadata?.hasProperty && locations.length > 0) {
                    // If property is also selected, go to first location
                    const firstSection = `location_0_${QUOTE_SECTIONS[0].id}`;
                    onSectionChange && onSectionChange(firstSection);
                    router.push(`/quotes/${quoteId}/${firstSection}`);
                  } else if (currentSectionIndex < allSections.length - 1) {
                    handleNext();
                  } else {
                    if (onSubmitQuote) {
                      onSubmitQuote(quoteId);
                    } else {
                      router.push('/quotes');
                    }
                  }
                }}
              >
                <span>
                  {quoteMetadata?.hasProperty && locations.length > 0
                    ? 'Continue to Locations'
                    : currentSectionIndex === allSections.length - 1 
                    ? 'Submit Quote' 
                    : 'Next Section'}
                </span>
                <MdArrowForward />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuoteMultiStepForm;

