import { useState, useEffect, useRef } from 'react';
import { MdAdd, MdDelete } from 'react-icons/md';
import styles from './DynamicList.module.scss';

const DynamicList = ({
  label,
  itemLabel,
  fields,
  value = [],
  onChange,
  required,
  readOnly = false,
  hideAddButton = false,
}) => {
  const [items, setItems] = useState(() => {
    if (value && Array.isArray(value) && value.length > 0) {
      return value.map((item, index) => ({
        ...item,
        id: item.id || Date.now() + index
      }));
    }
    return [{ id: Date.now() }];
  });
  const lastValueRef = useRef(JSON.stringify(value));

  // Sync items when value prop changes (e.g., when data is loaded from backend)
  useEffect(() => {
    const currentValueString = JSON.stringify(value);
    
    // Only update if value actually changed
    if (currentValueString !== lastValueRef.current) {
      lastValueRef.current = currentValueString;
      
      if (value && Array.isArray(value) && value.length > 0) {
        // Ensure all items have an id
        const itemsWithIds = value.map((item, index) => ({
          ...item,
          id: item.id || Date.now() + index
        }));
        setItems(itemsWithIds);
      } else if (!value || (Array.isArray(value) && value.length === 0)) {
        // Only set empty array if we don't have any items yet
        setItems(prevItems => prevItems.length === 0 ? [{ id: Date.now() }] : prevItems);
      }
    }
  }, [value]);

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

  const updateItem = (id, fieldName, fieldValue) => {
    const updatedItems = items.map(item => {
      if (item.id === id) {
        return { ...item, [fieldName]: fieldValue };
      }
      return item;
    });
    setItems(updatedItems);
    onChange && onChange(updatedItems);
  };

  return (
    <div className={styles.dynamicList}>
      <label className="form-label">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      
      {items.map((item, index) => (
        <div key={item.id} className={styles.listItem}>
          <div className={styles.itemHeader}>
            <span className={styles.itemNumber}>{itemLabel} {index + 1}</span>
            {items.length > 1 && !readOnly && (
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
            {fields.map(field => {
              const fieldValue = item[field.name] || '';
              return (
                <div key={field.name} className={field.col ? `col-md-${field.col}` : 'col-12'}>
                  <div className="mb-3">
                    <label className="form-label">
                      {field.label} {field.required && <span className="text-danger">*</span>}
                    </label>
                    {field.type === 'textarea' ? (
                      <textarea
                        className="form-control"
                        value={fieldValue}
                        onChange={(e) => !readOnly && updateItem(item.id, field.name, e.target.value)}
                        required={field.required}
                        rows={3}
                        readOnly={readOnly}
                      />
                    ) : (
                      <input
                        type={field.type || 'text'}
                        className="form-control"
                        value={fieldValue}
                        onChange={(e) => !readOnly && updateItem(item.id, field.name, e.target.value)}
                        required={field.required}
                        placeholder={field.placeholder}
                        readOnly={readOnly}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      
      {!hideAddButton && !readOnly && (
        <button
          type="button"
          className={`btn btn-outline-primary ${styles.addButton}`}
          onClick={addItem}
        >
          <MdAdd />
          <span>Add {itemLabel}</span>
        </button>
      )}
    </div>
  );
};

export default DynamicList;

