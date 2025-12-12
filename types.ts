import React from 'react';

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  ALGO_COACH = 'ALGO_COACH',
  INTERVIEW_LAB = 'INTERVIEW_LAB',
  RESUME_OPS = 'RESUME_OPS',
  TERMINAL = 'TERMINAL',
  PORTFOLIO = 'PORTFOLIO',
  SETTINGS = 'SETTINGS',
}

export interface NavItem {
  id: AppView;
  label: string;
  icon: React.ReactNode;
}