# New Quote Form - Setup Guide

## Overview
The New Quote form is a multi-step form with Google Places integration, auto-save functionality, and dynamic field rendering.

## Features Implemented

### 1. New Field Types
- **multiSelect**: Multiple checkbox selection
- **arrayGroup**: Repeating groups (e.g., warehouse locations)
- **dynamicList**: Dynamic list of items (e.g., coverage lines, deductibles)
- **boolean**: Yes/No buttons
- **textarea**: Multi-line text input
- **file**: File upload
- **addressAutocomplete**: Google Places Autocomplete with map preview

### 2. Google Maps Integration
- Google Places Autocomplete for address fields
- Map preview after address selection
- Automatic lat/lng capture

**Setup Required:**
Add to your `.env.local`:
```
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

### 3. UX Enhancements
- **Progress Tracker**: Shows "Section X of Y" at the top
- **Sticky Bar**: Save Draft and Next Section buttons at bottom
- **Auto-save**: 
  - Periodic save every 30 seconds
  - Debounced save 2 seconds after field changes
- **Conditional Rendering**: Fields show/hide based on other field values

### 4. Form Sections
- **coverage_request**: Coverage lines, limits, deductibles
- **underwriting_info**: Property details, warehouse locations, risk factors

## API Endpoints Expected

```
POST /quotes - Create new quote
GET /quotes - List all quotes
GET /quotes/:id - Get single quote
PUT /quotes/:id/sections/:section - Update section (manual save)
PATCH /quotes/:id/sections/:section - Auto-save section
DELETE /quotes/:id - Delete quote
```

## Routes

- `/quotes` - List page
- `/quotes/create` - Create new quote
- `/quotes/:id/coverage_request` - Section 1
- `/quotes/:id/underwriting_info` - Section 2

## Conditional Fields

Fields can be conditionally shown using the `conditional` property:

```json
{
  "name": "hazard_description",
  "conditional": {
    "field": "has_hazardous_materials",
    "value": true
  }
}
```

For array includes:
```json
{
  "name": "inland_marine_exposure",
  "conditional": {
    "field": "coverages_requested",
    "value": "Inland Marine",
    "operator": "includes"
  }
}
```

## Dynamic Lists

For fields like "Requested Limits" and "Deductibles", use `dynamicList` type:

```json
{
  "name": "requested_limits",
  "type": "dynamicList",
  "itemLabel": "Coverage Line",
  "fields": [
    { "name": "coverage_type", "label": "Coverage Type", "type": "text" },
    { "name": "limit", "label": "Limit", "type": "text" }
  ]
}
```

## Array Groups

For repeating groups like warehouse locations:

```json
{
  "name": "warehouse_locations",
  "type": "arrayGroup",
  "itemLabel": "Warehouse",
  "fields": [
    { "name": "address", "type": "addressAutocomplete" },
    { "name": "description", "type": "textarea" }
  ]
}
```

## Notes

- Auto-save only triggers if data has changed
- Form data persists across section navigation
- Google Maps API key is required for address autocomplete
- File uploads are stored as File objects (backend should handle FormData)

