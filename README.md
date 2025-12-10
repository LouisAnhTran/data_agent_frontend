# Data Agent Frontend

A modern, responsive React application with authentication and chatbot functionality, built with industry-standard tools and design patterns. This frontend connects to a LangGraph-based backend for streaming chat responses.

## Features

- **Authentication Page**: Clean email and password login form with validation
- **Chatbot Interface**: Interactive messaging UI with real-time streaming chat experience
- **Dark/Light Mode**: Seamless theme switching with persistent state
- **Modern UI**: Industry-standard design using Tailwind CSS
- **State Management**: Redux Toolkit for predictable state management
- **TypeScript**: Full type safety throughout the application
- **Responsive Design**: Works beautifully on all screen sizes
- **SSE Streaming**: Server-Sent Events for real-time chat responses
- **Thread Management**: Persistent conversation threads with thread IDs
- **Clarification Handling**: Prompts user for more details when query is unclear

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Redux Toolkit** - State management
- **React Router** - Client-side routing
- **Server-Sent Events (SSE)** - Real-time streaming from backend

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend server running on `http://localhost:8000` (or configured URL)

### Installation

1. Install dependencies (already installed, but if needed):

```bash
npm install
```

2. Configure the API endpoint:

Create a `.env` file in the root directory (or use the existing one):

```bash
VITE_API_BASE_URL=http://localhost:8000
```

You can change the URL to point to your backend server.

### Development

1. **Start the backend server first** (ensure it's running on the configured URL)

2. Start the frontend development server:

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
├── config/            # Configuration
│   └── index.ts          # API configuration
├── pages/             # Page components
│   ├── AuthPage.tsx      # Authentication page
│   └── ChatPage.tsx      # Chatbot interface with streaming
├── services/          # API services
│   └── chatApi.ts        # Chat API service with SSE support
├── store/             # Redux store
│   ├── index.ts          # Store configuration
│   ├── hooks.ts          # Typed Redux hooks
│   └── slices/           # Redux slices
│       ├── authSlice.ts      # Authentication state
│       ├── themeSlice.ts     # Theme state
│       └── chatSlice.ts      # Chat messages & thread state
├── App.tsx            # Main app component with routing
├── main.tsx           # Application entry point
└── index.css          # Global styles and Tailwind imports
```

## Usage

### Authentication

1. Navigate to the home page (`/`)
2. Enter any email and password (minimum 6 characters)
3. Click "Sign In" to access the chat interface

Note: Authentication is currently simulated on the frontend only.

### Chatbot

1. After logging in, you'll be redirected to the chat interface
2. Type your message in the input box at the bottom
3. Press Enter or click the send button
4. The bot will stream responses in real-time from the backend
5. If your query is unclear, the system will ask for clarification with a yellow notification banner
6. When clarification is needed, provide more details and send again
7. Toggle between dark and light mode using the theme toggle in the header
8. Click "Logout" to return to the authentication page

### Conversation Threading

- Each conversation maintains a unique `thread_id`
- The thread ID is automatically generated on first message
- Subsequent messages in the same session use the same thread ID
- This allows the backend to maintain conversation context
- Thread state is preserved until you logout or refresh

## Features in Detail

### Theme System

- Persistent dark/light mode using Redux
- Smooth transitions between themes
- System-wide theme application
- Toggle button with animated icons

### Chat Interface

- **Real-time Streaming**: Messages stream from backend using Server-Sent Events (SSE)
- **Typing Indicator**: Shows when bot is processing/responding
- **Auto-scroll**: Automatically scrolls to latest messages
- **Timestamped Messages**: Each message shows the time it was sent
- **Responsive Bubbles**: Different styles for user, bot, and system messages
- **Thread Management**: Maintains conversation context with thread IDs
- **Error Handling**: Displays error messages in the chat

### Clarification System

- **Smart Detection**: Backend detects when user query is unclear
- **Visual Feedback**: Yellow notification banner appears when clarification is needed
- **Action Prompts**: System messages guide users to provide more details
- **Seamless Flow**: Users can immediately provide clarification in the same conversation

### Authentication

- Email validation
- Password length validation
- Error messages for invalid inputs
- Protected routes (redirects to login if not authenticated)

## Backend Integration

### API Endpoint

The frontend connects to the backend `/chat/stream` endpoint with the following:

**Request Format:**
```json
{
  "user_query": "Your question here",
  "thread_id": "optional-thread-id",
  "next_node": "optional-next-node-for-clarification"
}
```

**Fields:**
- `user_query` (required): The user's message/question
- `thread_id` (optional): Thread ID for maintaining conversation context
- `next_node` (optional): The next node to resume from when providing clarification

**Response Format (SSE):**
```
data: {"type": "message", "content": "...", "message_type": "AIMessage", "thread_id": "..."}
data: {"type": "complete", "thread_id": "..."}
data: {"type": "human_required", "action": "user_freetext_input", "next_node": "...", "thread_id": "..."}
data: {"type": "error", "error": "Error message"}
```

### Response Types

1. **message**: Streaming message content from the bot
2. **complete**: Conversation completed successfully
3. **human_required**: User needs to provide clarification
   - `action: "user_freetext_input"` - Prompts for more details
   - `next_node` - The graph node to resume from after clarification
4. **error**: An error occurred during processing

### Clarification Flow

When the backend determines that a user query is unclear:

1. Backend sends `human_required` response with `next_node`
2. Frontend stores the `next_node` in Redux state
3. User provides clarification in the chat
4. Frontend sends the clarification with the stored `next_node` in the request
5. Backend resumes from the specified node with the clarification
6. Conversation continues seamlessly

### Environment Variables

- `VITE_API_BASE_URL`: Backend API base URL (default: `http://localhost:8000`)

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

### API Configuration

Edit `src/config/index.ts` or update `.env` file to change the backend URL:

```typescript
export const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
};
```

## License

MIT
