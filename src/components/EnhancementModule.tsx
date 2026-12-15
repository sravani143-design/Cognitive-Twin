import React from 'react';
import { BehavioralImprovementModule } from './behavioral/BehavioralImprovementModule';

export const EnhancementModule = ({ 
  metrics,
  insights,
  onUpdateMetrics
}: { 
  metrics: any;
  insights?: any;
  onUpdateMetrics?: (updater: (prev: any) => any) => void;
}) => {
  return (
    <BehavioralImprovementModule 
      metrics={metrics} 
      insights={insights}
      onUpdateMetrics={onUpdateMetrics}
    />
  );
};
