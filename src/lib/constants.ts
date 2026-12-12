// All type imports — no Prisma runtime values needed here
import type { Severity } from '@prisma/client'

// Clustering radius in meters
export const CLUSTERING_RADIUS_METERS = 500

// Days an incident stays open for merging
export const INCIDENT_MERGE_WINDOW_DAYS = 30

// Number of citizen verifications needed to auto-close a resolved incident
export const VERIFICATIONS_TO_CLOSE = 3

// Hours before an unacknowledged high-severity incident is auto-escalated
export const ESCALATION_THRESHOLD_HOURS = 48

// Minimum reports before escalation kicks in
export const ESCALATION_MIN_REPORTS = 5

// Number of times same location can recur before flagged as chronic
export const CHRONIC_FAILURE_THRESHOLD = 3
export const CHRONIC_FAILURE_WINDOW_DAYS = 60

// Category display labels
export const CATEGORY_LABELS: Record<string, string> = {
  DRAINAGE: 'Drainage / Waterlogging',
  GARBAGE: 'Garbage / Sanitation',
  ROAD: 'Road Damage / Potholes',
  STREETLIGHT: 'Streetlight',
  WATER: 'Water Supply',
  ENCROACHMENT: 'Encroachment',
  OTHER: 'Other',
}

// Category icons (Lucide icon names)
export const CATEGORY_ICONS: Record<string, string> = {
  DRAINAGE: 'Waves',
  GARBAGE: 'Trash2',
  ROAD: 'Construction',
  STREETLIGHT: 'Lightbulb',
  WATER: 'Droplets',
  ENCROACHMENT: 'AlertTriangle',
  OTHER: 'HelpCircle',
}

// Category to department code mapping
export const CATEGORY_TO_DEPARTMENT: Record<string, string> = {
  DRAINAGE: 'MUNICIPAL_DRAINAGE',
  GARBAGE: 'MUNICIPAL_SANITATION',
  ROAD: 'PWD_ROADS',
  STREETLIGHT: 'MUNICIPAL_ELECTRICITY',
  WATER: 'MUNICIPAL_WATER',
  ENCROACHMENT: 'MUNICIPAL_ENFORCEMENT',
  OTHER: 'MUNICIPAL_GENERAL',
}

// Department full names
export const DEPARTMENT_NAMES: Record<string, string> = {
  MUNICIPAL_DRAINAGE: 'Municipal Corporation – Drainage Department',
  MUNICIPAL_SANITATION: 'Municipal Corporation – Sanitation & Solid Waste',
  PWD_ROADS: 'Public Works Department (PWD) – Roads',
  MUNICIPAL_ELECTRICITY: 'Municipal Corporation – Electricity & Streetlights',
  MUNICIPAL_WATER: 'Municipal Corporation – Water Supply',
  MUNICIPAL_ENFORCEMENT: 'Municipal Corporation – Enforcement Cell',
  MUNICIPAL_GENERAL: 'Municipal Corporation – General',
}

// Severity labels and colors
export const SEVERITY_LABELS: Record<string, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
}

export const SEVERITY_COLORS: Record<string, string> = {
  LOW: 'bg-green-100 text-green-800',
  MEDIUM: 'bg-yellow-100 text-yellow-800',
  HIGH: 'bg-orange-100 text-orange-800',
  CRITICAL: 'bg-red-100 text-red-800',
}

// Status colors
export const STATUS_COLORS: Record<string, string> = {
  OPEN: 'bg-blue-100 text-blue-800',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-800',
  RESOLVED: 'bg-green-100 text-green-800',
  DISPUTED: 'bg-red-100 text-red-800',
  CLOSED: 'bg-gray-100 text-gray-800',
  ESCALATED: 'bg-purple-100 text-purple-800',
}

// Supported Indian languages
export const SUPPORTED_LANGUAGES = [
  { code: 'hi', name: 'Hindi', script: 'Devanagari' },
  { code: 'or', name: 'Odia', script: 'Odia' },
  { code: 'te', name: 'Telugu', script: 'Telugu' },
  { code: 'ta', name: 'Tamil', script: 'Tamil' },
  { code: 'bn', name: 'Bengali', script: 'Bengali' },
  { code: 'mr', name: 'Marathi', script: 'Devanagari' },
  { code: 'kn', name: 'Kannada', script: 'Kannada' },
  { code: 'ml', name: 'Malayalam', script: 'Malayalam' },
  { code: 'gu', name: 'Gujarati', script: 'Gujarati' },
  { code: 'pa', name: 'Punjabi', script: 'Gurmukhi' },
  { code: 'en', name: 'English', script: 'Latin' },
]

// Severity escalation based on report count
export function getSeverityFromReportCount(count: number, baseSeverity: string): string {
  if (count >= 20) return 'CRITICAL'
  if (count >= 10) return baseSeverity === 'LOW' ? 'MEDIUM' : 'HIGH'
  if (count >= 5) return baseSeverity === 'LOW' ? 'LOW' : baseSeverity
  return baseSeverity
}

// Map center defaults (Bhubaneswar for demo)
export const DEFAULT_MAP_CENTER = { lat: 20.2961, lng: 85.8245 }
export const DEFAULT_MAP_ZOOM = 13
