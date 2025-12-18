import { useState, useEffect, useRef } from 'react';
import { MdClose } from 'react-icons/md';
import BusinessNameSearch from './BusinessNameSearch';
import styles from './LocationSelectionModal.module.scss';

const COVERAGE_OPTIONS = [
  'Building',
  'Business Personal Property',
  'Business Income with Extra Expense',
  'Business Income without Extra Expense',
  'General Liability',
  'Warehouse Legal Liability',
  'Inland Marine',
];

const LocationSelectionModal = ({
  isOpen,
  onClose,
  locations = [],
  onSave,
  quoteId,
}) => {
  const [businessName, setBusinessName] = useState('');
  const [selectedCoverages, setSelectedCoverages] = useState([]);
  const hasInitializedRef = useRef(false);
  const lastIsOpenRef = useRef(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen && !lastIsOpenRef.current) {
      setBusinessName('');
      setSelectedCoverages([]);
      hasInitializedRef.current = true;
    } else if (!isOpen && lastIsOpenRef.current) {
      hasInitializedRef.current = false;
    }
    lastIsOpenRef.current = isOpen;
  }, [isOpen]);

  const handleCoverageToggle = (coverage) => {
    setSelectedCoverages(prev => {
      if (prev.includes(coverage)) {
        return prev.filter(c => c !== coverage);
      }
      return [...prev, coverage];
    });
  };

  const handleSubmit = () => {
    if (!businessName || businessName.trim() === '') {
      alert('Please enter a business name.');
      return;
    }
    
    if (selectedCoverages.length === 0) {
      alert('Please select at least one coverage.');
      return;
    }
    
    // Pass business name and selected coverages to onSave
    onSave && onSave({
      businessName: businessName.trim(),
      selectedCoverages,
    });
  };

  if (!isOpen) return null;

  // Determine coverage types
  const liabilityCoverages = ['General Liability', 'Warehouse Legal Liability'];
  const propertyCoverages = [
    'Building',
    'Business Personal Property',
    'Business Income with Extra Expense',
    'Business Income without Extra Expense',
    'Inland Marine',
  ];

  const hasLiability = selectedCoverages.some(c => liabilityCoverages.includes(c));
  const hasProperty = selectedCoverages.some(c => propertyCoverages.includes(c));

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>Create New Quote</h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
          >
            <MdClose size={24} />
          </button>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.locationCard}>
            <div className={styles.locationContent}>
              <div className={styles.addressSection}>
                <BusinessNameSearch
                  label="Business Name"
                  required
                  value={businessName}
                  onChange={(name, place) => {
                    setBusinessName(name);
                  }}
                />
              </div>

              <div className={styles.coverageFields}>
                <label className="form-label">
                  Coverage <span className="text-danger">*</span>
                </label>
                <div className="row" style={{ marginTop: '10px' }}>
                  {COVERAGE_OPTIONS.map((coverage) => (
                    <div key={coverage} className="col-md-6" style={{ marginBottom: '10px' }}>
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`coverage-${coverage}`}
                          checked={selectedCoverages.includes(coverage)}
                          onChange={() => handleCoverageToggle(coverage)}
                        />
                        <label className="form-check-label" htmlFor={`coverage-${coverage}`}>
                          {coverage}
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.modalFooter}>
          <div className={styles.footerRight}>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSubmit}
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationSelectionModal;

