// SIGNAL: Reusable validation functions - Used by Service layer for business rules

/**
 * Validates email format using regex
 * SIGNAL: Business rule - Email must match standard format
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates name meets minimum requirements
 * SIGNAL: Business rule - Name must be non-empty and within length limits
 */
export function validateName(name: string): boolean {
  return name.trim().length > 0 && name.trim().length <= 100;
}

/**
 * Validates age is a positive number
 * SIGNAL: Business rule - Age must be positive if provided
 */
export function validateAge(age: number): boolean {
  return age > 0 && age < 150;
}
