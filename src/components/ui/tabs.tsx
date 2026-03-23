import React, { useState, createContext, useContext } from 'react';
import { cn } from '@/lib/utils';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs?: TabItem[];
  defaultTab?: string;
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  children: React.ReactNode;
  variant?: 'underline' | 'pills';
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}

// Context for newer-style Tabs
interface TabsContextType {
  value: string;
  onValueChange: (value: string) => void;
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

const useTabsContext = () => {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs context not found');
  }
  return context;
};

const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(
  (
    {
      tabs,
      defaultTab,
      activeTab: controlledActiveTab,
      onTabChange,
      children,
      variant = 'underline',
      defaultValue,
      value,
      onValueChange,
    },
    ref
  ) => {
    // New-style state management
    const [internalValue, setInternalValue] = useState(value || defaultValue || '');

    // Old-style state management
    const [uncontrolledTab, setUncontrolledTab] = useState(defaultTab || tabs?.[0]?.id || '');
    const isControlled = controlledActiveTab !== undefined;
    const activeTab = isControlled ? controlledActiveTab : uncontrolledTab;

    const handleTabChange = (tabId: string) => {
      if (!isControlled) {
        setUncontrolledTab(tabId);
      }
      onTabChange?.(tabId);
    };

    const handleValueChange = (newValue: string) => {
      setInternalValue(newValue);
      onValueChange?.(newValue);
    };

    const currentValue = value ?? internalValue;

    const childrenArray = React.Children.toArray(children) as React.ReactElement[];
    const activeTabContent = childrenArray.find(
      (child) => child.props.tabId === activeTab || child.props.value === currentValue
    );

    // Use new-style if value props are provided, otherwise old-style
    const isNewStyle = defaultValue !== undefined || value !== undefined;

    if (isNewStyle) {
      return (
        <TabsContext.Provider
          value={{
            value: currentValue,
            onValueChange: handleValueChange,
          }}
        >
          <div ref={ref} className="w-full">
            {childrenArray}
          </div>
        </TabsContext.Provider>
      );
    }

    return (
      <div ref={ref} className="w-full">
        <div
          className={cn('flex gap-1', {
            'border-b border-gray-200': variant === 'underline',
          })}
          role="tablist"
        >
          {tabs?.map((tab) => (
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
                  'text-blue-600 border-b-2 border-blue-600':
                    activeTab === tab.id && variant === 'underline',
                  'text-gray-600 hover:text-gray-900':
                    activeTab !== tab.id && variant === 'underline',
                  'bg-blue-100 text-blue-900 rounded-full':
                    activeTab === tab.id && variant === 'pills',
                  'text-gray-600 hover:bg-gray-100 rounded-full':
                    activeTab !== tab.id && variant === 'pills',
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
  tabId?: string;
  children: React.ReactNode;
}

const TabPanel = React.forwardRef<HTMLDivElement, TabPanelProps>(
  ({ children }, ref) => <div ref={ref}>{children}</div>
);

TabPanel.displayName = 'TabPanel';

// New-style TabsList component
interface TabsListProps {
  children: React.ReactNode;
  className?: string;
}

const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
  ({ children, className = '' }, ref) => (
    <div
      ref={ref}
      role="tablist"
      className={cn('inline-flex items-center justify-center rounded-lg bg-gray-200 dark:bg-gray-800 p-1', className)}
    >
      {children}
    </div>
  )
);

TabsList.displayName = 'TabsList';

// New-style TabsTrigger component
interface TabsTriggerProps {
  children: React.ReactNode;
  value: string;
  className?: string;
}

const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ children, value, className = '' }, ref) => {
    const { value: contextValue, onValueChange } = useTabsContext();
    const isSelected = contextValue === value;

    return (
      <button
        ref={ref}
        role="tab"
        aria-selected={isSelected}
        onClick={() => onValueChange(value)}
        className={cn(
          'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium transition-colors',
          {
            'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm':
              isSelected,
            'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white':
              !isSelected,
          },
          className
        )}
      >
        {children}
      </button>
    );
  }
);

TabsTrigger.displayName = 'TabsTrigger';

// New-style TabsContent component
interface TabsContentProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ value, children, className = '' }, ref) => {
    const { value: contextValue } = useTabsContext();

    return contextValue === value ? (
      <div ref={ref} role="tabpanel" className={cn('mt-4', className)}>
        {children}
      </div>
    ) : null;
  }
);

TabsContent.displayName = 'TabsContent';

export { Tabs, TabPanel, TabsList, TabsTrigger, TabsContent };
