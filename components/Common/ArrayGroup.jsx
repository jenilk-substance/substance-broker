import { useState } from 'react';
import { MdAdd, MdDelete } from 'react-icons/md';
import AddressAutocomplete from './AddressAutocomplete';
import styles from './ArrayGroup.module.scss';

const ArrayGroup = ({
  label,
  itemLabel,
  fields,
  value = [],
  onChange,
  required,
}) => {
  const [items, setItems] = useState(value.length > 0 ? value : [{ id: Date.now() }]);

  const addItem = () => {
    const newItem = { id: Date.now() };
    const updatedItems = [...items, newItem];
    setItems(updatedItems);
    onChange && onChange(updatedItems);
  };

  const removeItem = (id) => {
    const updatedItems = items.filter(item => item.id !== id);
    setItems(updatedItems);
    onChange && onChange(updatedItems);
  };

  const updateItem = (id, fieldName, fieldValue, lat, lng) => {
    const updatedItems = items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [fieldName]: fieldValue };
        if (lat !== undefined) {
          updated[`${fieldName}_lat`] = lat;
          updated.location_lat = lat;
        }
        if (lng !== undefined) {
          updated[`${fieldName}_lng`] = lng;
          updated.location_lng = lng;
        }
        return updated;
      }
      return item;
    });
    setItems(updatedItems);
    onChange && onChange(updatedItems);
  };

  const renderField = (field, item, itemId) => {
    const fieldValue = item[field.name] || '';
    
    if (field.type === 'addressAutocomplete') {
      return (
        <AddressAutocomplete
          key={field.name}
          label={field.label}
          required={field.required}
          value={fieldValue}
          onChange={(address, lat, lng) => {
            updateItem(itemId, field.name, address, lat, lng);
          }}
          latField={`${field.name}_lat`}
          lngField={`${field.name}_lng`}
          formData={item}
        />
      );
    }
    
    if (field.type === 'textarea') {
      return (
        <div key={field.name} className={field.col ? `col-md-${field.col}` : 'col-12'}>
          <div className="mb-3">
            <label className="form-label">
              {field.label} {field.required && <span className="text-danger">*</span>}
            </label>
            <textarea
              className="form-control"
              value={fieldValue}
              onChange={(e) => updateItem(itemId, field.name, e.target.value)}
              required={field.required}
              rows={3}
            />
          </div>
        </div>
      );
    }
    
    if (field.type === 'hidden') {
      return null;
    }
    
    return (
      <div key={field.name} className={field.col ? `col-md-${field.col}` : 'col-12'}>
        <div className="mb-3">
          <label className="form-label">
            {field.label} {field.required && <span className="text-danger">*</span>}
          </label>
          <input
            type={field.type || 'text'}
            className="form-control"
            value={fieldValue}
            onChange={(e) => updateItem(itemId, field.name, e.target.value)}
            required={field.required}
            placeholder={field.placeholder}
          />
        </div>
      </div>
    );
  };

  return (
    <div className={styles.arrayGroup}>
      <label className="form-label">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      
      {items.map((item, index) => (
        <div key={item.id} className={styles.groupItem}>
          <div className={styles.itemHeader}>
            <span className={styles.itemNumber}>{itemLabel} {index + 1}</span>
            {items.length > 1 && (
              <button
                type="button"
                className={styles.removeButton}
                onClick={() => removeItem(item.id)}
              >
                <MdDelete />
              </button>
            )}
          </div>
          
          <div className="row">
            {fields.map(field => renderField(field, item, item.id))}
          </div>
        </div>
      ))}
      
      <button
        type="button"
        className={`btn btn-outline-primary ${styles.addButton}`}
        onClick={addItem}
      >
        <MdAdd />
        <span>Add {itemLabel}</span>
      </button>
    </div>
  );
};

export default ArrayGroup;

