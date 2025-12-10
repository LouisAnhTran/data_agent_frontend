# Data Agent Frontend

A modern, responsive React application with authentication and chatbot functionality, built with industry-standard tools and design patterns.

## Features

- **Authentication Page**: Clean email and password login form with validation
- **Chatbot Interface**: Interactive messaging UI with real-time chat experience
- **Dark/Light Mode**: Seamless theme switching with persistent state
- **Modern UI**: Industry-standard design using Tailwind CSS
- **State Management**: Redux Toolkit for predictable state management
- **TypeScript**: Full type safety throughout the application
- **Responsive Design**: Works beautifully on all screen sizes

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Redux Toolkit** - State management
- **React Router** - Client-side routing

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

Dependencies are already installed. If you need to reinstall:

```bash
npm install
```

### Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build

Create a production build:

```bash
npm run build
```

### Preview Production Build

Preview the production build locally:

```bash
npm run preview
```

## Project Structure

```
src/
├── components/         # Reusable components
│   ├── ThemeToggle.tsx    # Dark/light mode toggle
│   └── PrivateRoute.tsx   # Protected route wrapper
├── pages/             # Page components
│   ├── AuthPage.tsx      # Authentication page
│   └── ChatPage.tsx      # Chatbot interface
├── store/             # Redux store
│   ├── index.ts          # Store configuration
│   ├── hooks.ts          # Typed Redux hooks
│   └── slices/           # Redux slices
│       ├── authSlice.ts      # Authentication state
│       ├── themeSlice.ts     # Theme state
│       └── chatSlice.ts      # Chat messages state
├── App.tsx            # Main app component with routing
├── main.tsx           # Application entry point
└── index.css          # Global styles and Tailwind imports
```

## Usage

### Authentication

1. Navigate to the home page (`/`)
2. Enter any email and password (minimum 6 characters)
3. Click "Sign In" to access the chat interface

Note: This is a demo application. Authentication is simulated and doesn't connect to a real backend.

### Chatbot

1. After logging in, you'll be redirected to the chat interface
2. Type your message in the input box at the bottom
3. Press Enter or click the send button
4. The bot will respond with a demo message
5. Toggle between dark and light mode using the theme toggle in the header
6. Click "Logout" to return to the authentication page

## Features in Detail

### Theme System

- Persistent dark/light mode using Redux
- Smooth transitions between themes
- System-wide theme application
- Toggle button with animated icons

### Chat Interface

- Real-time message display
- Typing indicator animation
- Auto-scroll to latest messages
- Timestamped messages
- Responsive message bubbles

### Authentication

- Email validation
- Password length validation
- Error messages for invalid inputs
- Protected routes (redirects to login if not authenticated)

## Customization

### Colors

Edit `tailwind.config.js` to customize the color scheme:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        // Customize these values
      },
    },
  },
}
```

### Chatbot Logic

To connect to a real chatbot API, modify the `handleSend` function in `src/pages/ChatPage.tsx`.

## License

MIT
