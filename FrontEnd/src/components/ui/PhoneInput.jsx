import React, { useState, useEffect } from 'react';
import { Input } from './input';
import { Label } from './label';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';
import { formatPhoneInput, validatePhoneNumber } from '@/utils/phoneValidation';
import { cn } from '@/lib/utils';
import { AlertCircle, CheckCircle } from 'lucide-react';

const PhoneInput = React.forwardRef(({
  label,
  value = '',
  onChange,
  onValidationChange,
  placeholder = 'Enter phone number',
  required = false,
  disabled = false,
  className,
  showValidation = true,
  country = 'INTERNATIONAL',
  width = '450px',
  ...props
}, ref) => {
  const [inputValue, setInputValue] = useState(value);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);

  // Update internal state when external value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Validate phone number
  const validatePhone = (phoneValue) => {
    if (!required && (!phoneValue || phoneValue.trim() === '')) {
      return { isValid: true, error: '' };
    }

    return validatePhoneNumber(phoneValue);
  };

  // Handle input change
  const handleInputChange = (e) => {
    const rawValue = e.target.value;
    const formattedValue = formatPhoneInput(rawValue);
    
    setInputValue(formattedValue);
    
    // Validate if touched or if there's a value
    if (touched || formattedValue) {
      const validation = validatePhone(formattedValue);
      setError(validation.error);
      
      // Notify parent of validation state
      if (onValidationChange) {
        onValidationChange(validation.isValid, validation.error);
      }
    }
    
    // Always call onChange to update parent state
    if (onChange) {
      onChange(formattedValue);
    }
  };

  // Handle blur event
  const handleBlur = () => {
    setTouched(true);
    const validation = validatePhone(inputValue);
    setError(validation.error);
    
    if (onValidationChange) {
      onValidationChange(validation.isValid, validation.error);
    }
  };

  // Handle focus event
  const handleFocus = () => {
    // Clear error on focus if field is empty
    if (!inputValue) {
      setError('');
    }
  };

  const hasError = showValidation && touched && error;

  return (
    <div className="space-y-2  w-full">
      {label && (
        <Label className="text-gray-700 font-medium">
          {label}
        </Label>
      )}
      
      <div className="relative mt-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Input
            style ={{width:"580px"}}
              ref={ref}
              type="tel"
              value={inputValue}
              onChange={handleInputChange}
              onBlur={handleBlur}
              onFocus={handleFocus}
              placeholder={placeholder}
              disabled={disabled}
              minLength={13}
              maxLength={13}
              pattern="[0-9]{13}"
              className={cn(
                "w-full",
                className,
                hasError && "border-red-500 focus:border-red-500 focus:ring-red-500/20"
              )}
              {...props}
            />
          </TooltipTrigger>
          <TooltipContent>
            Enter a valid phone number (10-15 digits). International format (+country code) is supported.
          </TooltipContent>
        </Tooltip>
        
    
      </div>
      
      {/* Error message */}
      {hasError && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <AlertCircle className="h-4 w-4" />
          {error}
        </p>
      )}
      
      {/* Helper text for valid input */}
      {showValidation && !hasError && inputValue && touched && (
        <p className="text-sm text-green-600 flex items-center gap-1">
          <CheckCircle className="h-4 w-4" />
          Valid phone number
        </p>
      )}
    </div>
  );
});

PhoneInput.displayName = 'PhoneInput';

export default PhoneInput;