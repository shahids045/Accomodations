/**
 * Field Mapper Component
 *
 * Allows dragging and mapping of source fields to destination fields
 */

'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Trash2, ArrowRight } from 'lucide-react';

interface FieldMapping {
  sourceField: string;
  destinationField: string;
  dataType?: string;
  transform?: string;
}

interface FieldMapperProps {
  mappings: FieldMapping[];
  sourceFields: string[];
  destinationFields: string[];
  onMappingsChange: (mappings: FieldMapping[]) => void;
  dataTypes?: string[];
}

export function FieldMapper({
  mappings,
  sourceFields,
  destinationFields,
  onMappingsChange,
  dataTypes = ['string', 'number', 'boolean', 'datetime'],
}: FieldMapperProps) {
  const [newSourceField, setNewSourceField] = useState('');
  const [newDestField, setNewDestField] = useState('');
  const [newDataType, setNewDataType] = useState('string');

  const handleAddMapping = () => {
    if (newSourceField && newDestField) {
      const newMapping: FieldMapping = {
        sourceField: newSourceField,
        destinationField: newDestField,
        dataType: newDataType,
      };

      onMappingsChange([...mappings, newMapping]);
      setNewSourceField('');
      setNewDestField('');
      setNewDataType('string');
    }
  };

  const handleRemoveMapping = (index: number) => {
    onMappingsChange(mappings.filter((_, i) => i !== index));
  };

  const handleUpdateMapping = (index: number, field: keyof FieldMapping, value: string) => {
    const updated = [...mappings];
    updated[index] = { ...updated[index], [field]: value };
    onMappingsChange(updated);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
          Field Mappings
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Map source fields to destination fields
        </p>
      </div>

      {/* Existing Mappings */}
      {mappings.length > 0 && (
        <Card className="p-4 space-y-3">
          {mappings.map((mapping, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
            >
              {/* Source Field */}
              <div className="flex-1">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                  From
                </p>
                <Select
                  value={mapping.sourceField}
                  onValueChange={(value) =>
                    handleUpdateMapping(index, 'sourceField', value)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select source field" />
                  </SelectTrigger>
                  <SelectContent>
                    {sourceFields.map((field) => (
                      <SelectItem key={field} value={field}>
                        {field}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Arrow */}
              <ArrowRight className="w-5 h-5 text-gray-400 mt-6" />

              {/* Destination Field */}
              <div className="flex-1">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                  To
                </p>
                <Select
                  value={mapping.destinationField}
                  onValueChange={(value) =>
                    handleUpdateMapping(index, 'destinationField', value)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select destination field" />
                  </SelectTrigger>
                  <SelectContent>
                    {destinationFields.map((field) => (
                      <SelectItem key={field} value={field}>
                        {field}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Data Type */}
              <div className="flex-1">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                  Type
                </p>
                <Select
                  value={mapping.dataType || 'string'}
                  onValueChange={(value) =>
                    handleUpdateMapping(index, 'dataType', value)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {dataTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Remove Button */}
              <button
                onClick={() => handleRemoveMapping(index)}
                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg mt-6"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </Card>
      )}

      {/* Add New Mapping */}
      <Card className="p-4 space-y-4">
        <h4 className="font-medium text-gray-900 dark:text-white">
          Add New Mapping
        </h4>

        <div className="space-y-3">
          {/* Source Field */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">
              Source Field
            </label>
            <Select value={newSourceField} onValueChange={setNewSourceField}>
              <SelectTrigger>
                <SelectValue placeholder="Select source field" />
              </SelectTrigger>
              <SelectContent>
                {sourceFields.map((field) => (
                  <SelectItem key={field} value={field}>
                    {field}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Destination Field */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">
              Destination Field
            </label>
            <Select value={newDestField} onValueChange={setNewDestField}>
              <SelectTrigger>
                <SelectValue placeholder="Select destination field" />
              </SelectTrigger>
              <SelectContent>
                {destinationFields.map((field) => (
                  <SelectItem key={field} value={field}>
                    {field}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Data Type */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">
              Data Type
            </label>
            <Select value={newDataType} onValueChange={setNewDataType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {dataTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Add Button */}
          <Button
            onClick={handleAddMapping}
            className="w-full gap-2"
            disabled={!newSourceField || !newDestField}
          >
            <Plus className="w-4 h-4" />
            Add Mapping
          </Button>
        </div>
      </Card>
    </div>
  );
}
