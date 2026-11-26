# Assignment: Form Wizard

## Introduction

HomeLender, a growing mortgage company, needs a multi-step loan application form for potential borrowers. The company wants applicants to be able to save their progress and return later to complete the application. They've tried using traditional multi-page forms, but users often lose their progress when navigating between pages or if their browser crashes. They want a modern solution that provides a smooth user experience while preserving data.

## Requirements

- Create a multi-step form wizard using vanilla JavaScript and Vite that includes these sections:
   - Page 1: Personal Information and Loan Information (name, email, phone, address, loan amount, purpose, preferred term)
   - Page 2: Review & Submit (display all information for review)

- User Interface Requirements:
   - Display one section at a time
   - Show progress indicator (e.g., "Step 2 of 4")
   - Include "Next" button on first page 
   - Include "Previous" and "Submit" buttons on second page
   - Style the form professionally using CSS

- Data Management Requirements:
   - Save form data to browser storage after each field change
   - Restore saved data when the form loads
   - Clear saved data after successful submission
   - Implement proper data validation for all fields

- Technical Requirements:
   - Use Vite for project setup and development
   - Implement all JavaScript in ES6+ syntax
   - Create separate modules for different functionalities
   - Handle all form events using event delegation where appropriate
   - Include error handling for storage access limits
   - Ensure the application works across different browser tabs
   - Raise a notification (such as a JavaScript `alert()`) upon clicking "Submit" to emulate a successful submission and redirect to first page

- Validation Rules:
   - All fields are required
   - Loan amount must be numbers
   - Loan purpose options must be "Home Purchase", "Refinance", and "Home Renovation"
   - Loan term must be 15, 20, or 30 years

## Starter Files

Start with a new Vite project. Use the following commands:

```bash
npm create vite@latest loan-application -- --template vanilla
cd loan-application
npm install
```

## Deliverables

1. All source code files
2. A `README.md` file containing:
   - Setup instructions
   - Description of your storage solution
   - Any assumptions or design decisions made
3. Screenshots of the form in various states (initial, partially completed, validation errors, review step)