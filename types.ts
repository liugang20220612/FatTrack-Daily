import React from 'react';

export interface WeightEntry {
  id: string;
  date: string; // ISO string YYYY-MM-DD
  weight: number;
}

export interface RunEntry {
  id: string;
  date: string; // ISO string YYYY-MM-DD
  distance: number; // in km
  duration: number; // in minutes
}

export interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  icon: React.ReactNode;
}