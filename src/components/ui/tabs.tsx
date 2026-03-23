import React, { useState } from 'react';
import { cn } from '@/lib/utils';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  defaultTab?: string;
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  children: React.ReactNode;
  variant?: 'underline' | 'pills';
}

const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(
  (
    { tabs, defaultTab, activeTab: controlledActiveTab, onTabChange, children, variant = 'underline' },
    ref
  ) => {
    const [uncontrolledTab, setUncontrolledTab] = useState(defaultTab || tabs[0]?.id);
    const isControlled = controlledActiveTab !== undefined;
    const activeTab = isControlled ? controlledActiveTab : uncontrolledTab;

    const handleTabChange = (tabId: string) => {
      if (!isControlled) {
        setUncontrolledTab(tabId);
      }
      onTabChange?.(tabId);
    };

    const childrenArray = React.Children.toArray(children) as React.ReactElement[];
    const activeTabContent = childrenArray.find((child) => child.props.tabId === activeTab);

    return (
      <div ref={ref} className="w-full">
        <div
          className={cn('flex gap-1', {
            'border-b border-gray-200': variant === 'underline',
          })}
          role="tablist"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`tab-panel-${tab.id}`}
              disabled={tab.disabled}
              onClick={() => !tab.disabled && handleTabChange(tab.id)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 font-medium text-sm transition-colors whitespace-nowrap',
                {
                  'text-blue-600 border-b-2 border-blue-600': activeTab === tab.id && variant === 'underline',
                  'text-gray-600 hover:text-gray-900': activeTab !== tab.id && variant === 'underline',
                  'bg-blue-100 text-blue-900 rounded-full': activeTab === tab.id && variant === 'pills',
                  'text-gray-600 hover:bg-gray-100 rounded-full': activeTab !== tab.id && variant === 'pills',
                  'text-gray-400 cursor-not-allowed': tab.disabled,
                }
              )}
            >
              {tab.icon && <span>{tab.icon}</span>}
              {tab.label}
            </button>
          ))}
        </div>

        <div id={`tab-panel-${activeTab}`} role="tabpanel" className="mt-4">
          {activeTabContent}
        </div>
      </div>
    );
  }
);

Tabs.displayName = 'Tabs';

interface TabPanelProps {
  tabId: string;
  children: React.ReactNode;
}

const TabPanel = React.forwardRef<HTMLDivElement, TabPanelProps>(({ children }, ref) => (
  <div ref={ref}>{children}</div>
));

TabPanel.displayName = 'TabPanel';

export { Tabs, TabPanel };
