 
import { useState, useEffect } from 'react';
import * as MdIcons from 'react-icons/md';
import * as FcIcons from 'react-icons/fc';
import * as SiIcons from 'react-icons/si';
import styles from './CommonForm.module.scss';
import AddressAutocomplete from './AddressAutocomplete';
import DynamicList from './DynamicList';
import ArrayGroup from './ArrayGroup';

const CommonForm = ({
  config,
  onSubmit,
  onCancel,
  formData = {},
  permissions = {},
  handleChangeInput,
  handleChangeSelect,
  handleChangeCheckbox,
  handlePermissionChange,
  handleChangeArray,
  handleChangeDynamicList,
}) => {

  const getIcon = (iconName) => {
    if (!iconName) return null;
    const Icon = MdIcons[iconName] || FcIcons[iconName] || SiIcons[iconName];
    return Icon ? <Icon size={20} /> : null;
  };

  // Handlers are controlled by parent via props

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit && onSubmit(formData, permissions);
  };

  const renderField = (field) => {
    const colClass = field.col ? `col-md-${field.col}` : 'col-12';

    switch (field.type) {
      case 'text':
      case 'email':
      case 'password':
        return (
          <div key={field.name} className={colClass}>
            <div className="mb-3">
              <label className="form-label">{field.label} {field.required && <span className="text-danger">*</span>}</label>
              <div className={styles.inputGroup}>
                {field.icon && <span className={styles.inputIcon}>{getIcon(field.icon)}</span>}
                <input
                  type={field.type}
                  className={`form-control ${field.icon ? styles.withIcon : ''}`}
                  placeholder={field.placeholder}
                  required={field.required}
                  value={formData[field.name] || ''}
                  onChange={(e) => handleChangeInput && handleChangeInput(field.name, e.target.value)}
                />
              </div>
            </div>
          </div>
        );

      case 'select':
        return (
          <div key={field.name} className={colClass}>
            <div className="mb-3">
              <label className="form-label">{field.label} {field.required && <span className="text-danger">*</span>}</label>
              <select
                className="form-select"
                required={field.required}
                value={formData[field.name] || ''}
                onChange={(e) => handleChangeSelect && handleChangeSelect(field.name, e.target.value)}
              >
                <option value="">{field.placeholder}</option>
                {field.options?.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        );

      case 'checkbox':
        return (
          <div key={field.name} className={colClass}>
            <div className="form-check mb-3">
              <input
                type="checkbox"
                className="form-check-input"
                id={field.name}
                checked={!!formData[field.name]}
                onChange={(e) => handleChangeCheckbox && handleChangeCheckbox(field.name, e.target.checked)}
              />
              <label className="form-check-label" htmlFor={field.name}>
                {field.label}
              </label>
            </div>
          </div>
        );

      case 'textarea':
        return (
          <div key={field.name} className={colClass}>
            <div className="mb-3">
              <label className="form-label">{field.label} {field.required && <span className="text-danger">*</span>}</label>
              <textarea
                className="form-control"
                placeholder={field.placeholder}
                required={field.required}
                rows={field.rows || 4}
                value={formData[field.name] || ''}
                onChange={(e) => handleChangeInput && handleChangeInput(field.name, e.target.value)}
              />
            </div>
          </div>
        );

      case 'boolean':
        return (
          <div key={field.name} className={colClass}>
            <div className="mb-3">
              <label className="form-label">{field.label} {field.required && <span className="text-danger">*</span>}</label>
              <div className={styles.booleanGroup}>
                <button
                  type="button"
                  className={`btn ${formData[field.name] === true ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => handleChangeInput && handleChangeInput(field.name, true)}
                >
                  Yes
                </button>
                <button
                  type="button"
                  className={`btn ${formData[field.name] === false ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => handleChangeInput && handleChangeInput(field.name, false)}
                >
                  No
                </button>
              </div>
            </div>
          </div>
        );

      case 'multiSelect':
        const selectedValues = formData[field.name] || [];
        return (
          <div key={field.name} className={colClass}>
            <div className="mb-3">
              <label className="form-label">{field.label} {field.required && <span className="text-danger">*</span>}</label>
              <div className={styles.multiSelectContainer}>
                {field.options?.map(option => {
                  const isSelected = selectedValues.includes(option);
                  return (
                    <div key={option} className={styles.multiSelectOption}>
                      <input
                        type="checkbox"
                        id={`${field.name}_${option}`}
                        checked={isSelected}
                        onChange={(e) => {
                          let newValues = [...selectedValues];
                          if (e.target.checked) {
                            newValues.push(option);
                          } else {
                            newValues = newValues.filter(v => v !== option);
                          }
                          handleChangeInput && handleChangeInput(field.name, newValues);
                        }}
                      />
                      <label htmlFor={`${field.name}_${option}`}>{option}</label>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );

      case 'file':
        return (
          <div key={field.name} className={colClass}>
            <div className="mb-3">
              <label className="form-label">{field.label} {field.required && <span className="text-danger">*</span>}</label>
              <input
                type="file"
                className="form-control"
                accept={field.allowedTypes?.map(t => `.${t}`).join(',')}
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file && handleChangeInput) {
                    handleChangeInput(field.name, file);
                  }
                }}
              />
              {formData[field.name] && typeof formData[field.name] === 'object' && (
                <div className={styles.fileInfo}>
                  <span>{formData[field.name].name}</span>
                </div>
              )}
            </div>
          </div>
        );

      case 'addressAutocomplete':
        return (
          <div key={field.name} className={colClass}>
            <AddressAutocomplete
              label={field.label}
              required={field.required}
              value={formData[field.name] || ''}
              onChange={(address, lat, lng) => {
                handleChangeInput && handleChangeInput(field.name, address);
                if (lat !== undefined && lng !== undefined) {
                  // Find and update lat/lng fields
                  const parentData = formData;
                  if (field.latField) {
                    handleChangeInput && handleChangeInput(field.latField, lat);
                  }
                  if (field.lngField) {
                    handleChangeInput && handleChangeInput(field.lngField, lng);
                  }
                }
              }}
              latField={field.latField}
              lngField={field.lngField}
              formData={formData}
            />
          </div>
        );

      case 'dynamicList':
        return (
          <div key={field.name} className={colClass}>
            <DynamicList
              label={field.label}
              itemLabel={field.itemLabel}
              fields={field.fields}
              value={formData[field.name] || []}
              onChange={(value) => handleChangeDynamicList && handleChangeDynamicList(field.name, value)}
              required={field.required}
              readOnly={field.readOnly}
              hideAddButton={field.hideAddButton || field.name === 'requested_limits'}
            />
          </div>
        );

      case 'arrayGroup':
        return (
          <div key={field.name} className={colClass}>
            <ArrayGroup
              label={field.label}
              itemLabel={field.itemLabel}
              fields={field.fields}
              value={formData[field.name] || []}
              onChange={(value) => handleChangeArray && handleChangeArray(field.name, value)}
              required={field.required}
            />
          </div>
        );

      case 'hidden':
        return null;

      default:
        return null;
    }
  };

  return (
    <div className={styles.formContainer}>
      {config.title && (
        <div className={styles.formHeader}>
          <h2>{config.title}</h2>
          {config.subtitle && <p>{config.subtitle}</p>}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row">
          {config.fields?.map(field => {
            // Handle conditional rendering
            if (field.conditional) {
              const { field: conditionField, value, operator } = field.conditional;
              const conditionValue = formData[conditionField];
              
              let shouldShow = false;
              if (operator === 'includes') {
                shouldShow = Array.isArray(conditionValue) && conditionValue.includes(value);
              } else if (operator === 'equals') {
                shouldShow = conditionValue === value;
              } else if (operator === 'notEquals') {
                shouldShow = conditionValue !== value;
              } else {
                // Default: check if value matches (handles boolean true/false)
                shouldShow = conditionValue === value;
              }
              
              if (!shouldShow) return null;
            }
            
            return renderField(field);
          })}
        </div>

        {/* Permissions Section for Role Form */}
        {config.permissionsSection && (
          <div className={styles.permissionsSection}>
            <div className={styles.permissionsHeader}>
              <h5>{config.permissionsSection.title}</h5>
              <p>{config.permissionsSection.subtitle}</p>
            </div>

            <div className={styles.permissionsTable}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Module</th>
                    {config.permissionsSection.modules[0]?.permissions.map(perm => (
                      <th key={perm}>{perm}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {config.permissionsSection.modules.map(module => (
                    <tr key={module.id}>
                      <td>
                        <div className={styles.moduleName}>
                          {getIcon(module.icon)}
                          <span>{module.name}</span>
                        </div>
                      </td>
                      {module.permissions.map(perm => (
                        <td key={perm}>
                          <input
                            type="checkbox"
                            className="form-check-input"
                            onChange={() => handlePermissionChange && handlePermissionChange(module.id, perm)}
                            checked={permissions[module.id]?.[perm] || false}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer with Social Login */}
        {config.footer && (
          <div className={styles.formFooter}>
            {config.footer.forgotPassword && (
              <div className={styles.forgotPassword}>
                <a href={config.footer.forgotPassword.link}>
                  {config.footer.forgotPassword.text}
                </a>
              </div>
            )}

            {config.footer.socialLogin && (
              <div className={styles.socialLogin}>
                <p>{config.footer.socialLogin.text}</p>
                <div className={styles.socialButtons}>
                  {config.footer.socialLogin.providers.map(provider => (
                    <button
                      key={provider.name}
                      type="button"
                      className={styles.socialButton}
                    >
                      {getIcon(provider.icon)}
                      <span>{provider.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {config.footer.signup && (
              <div className={styles.signupLink}>
                <span>{config.footer.signup.text} </span>
                <a href={config.footer.signup.link}>
                  {config.footer.signup.linkText}
                </a>
              </div>
            )}
          </div>
        )}

        {/* Form Buttons - Only render if buttons are provided */}
        {config.buttons && config.buttons.length > 0 && (
          <div className={styles.formButtons}>
            {config.buttons.map((button, index) => (
              <button
                key={index}
                type={button.type}
                className={`btn btn-${button.variant} ${button.fullWidth ? 'w-100' : ''}`}
                onClick={button.type === 'button' ? onCancel : undefined}
              >
                {button.label}
              </button>
            ))}
          </div>
        )}
      </form>
    </div>
  );
};

export default CommonForm;

