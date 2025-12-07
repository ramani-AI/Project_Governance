// # frontend/src/utils/validators.js
// Form validation utilities

export const validators = {
  // Email validation
  isValidEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  },

  // Password validation
  isValidPassword: (password) => {
    return password && password.length >= 8
  },

  // Weak password check (should have uppercase, lowercase, number, special char)
  isStrongPassword: (password) => {
    const hasUppercase = /[A-Z]/.test(password)
    const hasLowercase = /[a-z]/.test(password)
    const hasNumber = /\d/.test(password)
    const hasSpecial = /[!@#$%^&*]/.test(password)
    return hasUppercase && hasLowercase && hasNumber && hasSpecial && password.length >= 8
  },

  // Name validation (min 2 chars, no numbers)
  isValidName: (name) => {
    const nameRegex = /^[a-zA-Z\s]{2,}$/
    return nameRegex.test(name.trim())
  },

  // Date validation
  isValidDate: (dateString) => {
    const date = new Date(dateString)
    return date instanceof Date && !isNaN(date)
  },

  // Number validation
  isValidNumber: (number) => {
    return !isNaN(number) && number !== null && number !== ''
  },

  // Project ID validation (alphanumeric, no spaces)
  isValidProjectID: (id) => {
    const idRegex = /^[A-Z0-9]{2,20}$/
    return idRegex.test(id)
  },

  // Department ID validation
  isValidDepartmentID: (id) => {
    const idRegex = /^[A-Z0-9]{1,10}$/
    return idRegex.test(id)
  },

  // Required field validation
  isRequired: (value) => {
    return value && value.trim().length > 0
  },

  // Min length validation
  minLength: (value, min) => {
    return value && value.length >= min
  },

  // Max length validation
  maxLength: (value, max) => {
    return value && value.length <= max
  },

  // Decimal number validation (for currency)
  isValidDecimal: (value, maxDecimals = 2) => {
    const decimalRegex = new RegExp(`^\\d+(\\.\\d{1,${maxDecimals}})?$`)
    return decimalRegex.test(value)
  }
}

// Form validation schemas
export const validationSchemas = {
  login: {
    email: { required: true, validate: (v) => validators.isValidEmail(v) },
    password: { required: true, validate: (v) => validators.isRequired(v) }
  },

  signup: {
    name: { required: true, validate: (v) => validators.isValidName(v) },
    email: { required: true, validate: (v) => validators.isValidEmail(v) },
    password: { required: true, validate: (v) => validators.isStrongPassword(v) },
    employeeId: { required: true, validate: (v) => validators.isValidNumber(v) }
  },

  project: {
    projectId: { required: true, validate: (v) => validators.isValidProjectID(v) },
    projectName: { required: true, validate: (v) => validators.isRequired(v) },
    status: { required: true },
    priority: { required: true },
    startDate: { required: true, validate: (v) => validators.isValidDate(v) },
    endDate: { validate: (v) => !v || validators.isValidDate(v) },
    value: { validate: (v) => !v || validators.isValidDecimal(v) },
    cost: { validate: (v) => !v || validators.isValidDecimal(v) }
  },

  employee: {
    name: { required: true, validate: (v) => validators.isValidName(v) },
    designation: { required: true, validate: (v) => validators.isRequired(v) },
    email: { validate: (v) => !v || validators.isValidEmail(v) },
    status: { required: true }
  },

  department: {
    departmentId: { required: true, validate: (v) => validators.isValidDepartmentID(v) },
    departmentName: { required: true, validate: (v) => validators.isRequired(v) }
  }
}

export const validateForm = (data, schema) => {
  const errors = {}

  for (const field in schema) {
    const rules = schema[field]
    const value = data[field]

    if (rules.required && !validators.isRequired(value)) {
      errors[field] = `${field} is required`
    } else if (rules.validate && value && !rules.validate(value)) {
      errors[field] = `${field} is invalid`
    }
  }

  return errors
}

export default validators
