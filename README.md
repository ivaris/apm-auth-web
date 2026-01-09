# APM Auth Web - Amplify Gen 2 React App

This is an AWS Amplify Gen 2 application built with React, TypeScript, and Vite. It includes authentication and a simple Todo application with real-time data synchronization.

## Features

- AWS Amplify Gen 2 backend
- Email-based authentication
- Real-time Todo list with CRUD operations
- TypeScript support
- Vite for fast development
- Amplify UI React components

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm or yarn
- AWS account (for deployment)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the Amplify sandbox (local backend):
```bash
npm run amplify-sandbox
```

This will:
- Deploy a local development backend
- Generate the `amplify_outputs.json` file
- Watch for backend changes

3. In a separate terminal, start the development server:
```bash
npm run dev
```

4. Open your browser to the URL shown in the terminal (usually http://localhost:5173)

## Project Structure

```
apm-auth-web/
├── amplify/
│   ├── auth/
│   │   └── resource.ts          # Authentication configuration
│   ├── data/
│   │   └── resource.ts          # Data model and API configuration
│   └── backend.ts               # Backend entry point
├── src/
│   ├── App.tsx                  # Main application component
│   ├── App.css                  # Application styles
│   ├── main.tsx                 # Application entry point
│   └── index.css                # Global styles
├── index.html                   # HTML template
├── package.json                 # Dependencies and scripts
├── tsconfig.json                # TypeScript configuration
├── vite.config.ts               # Vite configuration
└── amplify.yml                  # Amplify hosting configuration
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run amplify-sandbox` - Start Amplify sandbox environment

## Authentication

The app uses AWS Cognito for authentication with email/password login. The Authenticator component from @aws-amplify/ui-react provides a complete authentication UI.

## Data Model

The app includes a simple Todo model with:
- `content` - String field for the todo text
- `isDone` - Boolean field for completion status
- Owner-based authorization (users can only access their own todos)

## Deployment

To deploy to AWS Amplify:

1. Push your code to a Git repository (GitHub, GitLab, etc.)
2. Connect your repository to AWS Amplify Console
3. Amplify will automatically detect the configuration and deploy

## Learn More

- [AWS Amplify Gen 2 Documentation](https://docs.amplify.aws/gen2/)
- [Amplify UI React Documentation](https://ui.docs.amplify.aws/react)
- [Vite Documentation](https://vitejs.dev/)
