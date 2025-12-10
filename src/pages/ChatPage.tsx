import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout } from '../store/slices/authSlice';
import {
  addMessage,
  setTyping,
  setThreadId,
  setNeedsClarification,
  setError,
  clearMessages,
} from '../store/slices/chatSlice';
import ThemeToggle from '../components/ThemeToggle';
import { chatApiService, StreamMessage } from '../services/chatApi';

const ChatPage: React.FC = () => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const {
    messages,
    isTyping,
    threadId,
    nextNode,
    needsClarification,
    clarificationAction,
  } = useAppSelector((state) => state.chat);
  const { user } = useAppSelector((state) => state.auth);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userQuery = input.trim();

    const userMessage = {
      id: Date.now().toString(),
      text: userQuery,
      sender: 'user' as const,
      timestamp: new Date(),
    };

    dispatch(addMessage(userMessage));
    setInput('');
    dispatch(setTyping(true));
    dispatch(setError(null));

    // If not continuing a clarification, reset nextNode
    const currentNextNode = needsClarification ? nextNode : null;
    if (!needsClarification) {
      dispatch(setNeedsClarification({ needs: false, action: null, nextNode: null }));
    }

    try {
      await chatApiService.streamChat(userQuery, threadId, currentNextNode, {
        onMessage: (message: StreamMessage) => {
          if (message.content && message.message_type !== 'HumanMessage') {
            const botMessage = {
              id: `${Date.now()}-${Math.random()}`,
              text: message.content,
              sender: 'bot' as const,
              timestamp: new Date(),
              messageType: message.message_type,
            };
            dispatch(addMessage(botMessage));
          }
        },
        onComplete: (data: StreamMessage) => {
          dispatch(setTyping(false));
          if (data.thread_id && !threadId) {
            dispatch(setThreadId(data.thread_id));
          }
          // Reset clarification state on successful completion
          dispatch(setNeedsClarification({ needs: false, action: null, nextNode: null }));
        },
        onHumanRequired: (data: StreamMessage) => {
          dispatch(setTyping(false));
          if (data.thread_id && !threadId) {
            dispatch(setThreadId(data.thread_id));
          }

          if (data.action === 'user_freetext_input') {
            dispatch(
              setNeedsClarification({
                needs: true,
                action: data.action,
                nextNode: data.next_node || null,
              })
            );

            const clarificationMessage = {
              id: `${Date.now()}-system`,
              text: 'I need more information to help you. Could you please provide more details or clarify your request?',
              sender: 'system' as const,
              timestamp: new Date(),
            };
            dispatch(addMessage(clarificationMessage));
          }
        },
        onError: (errorMsg: string) => {
          dispatch(setTyping(false));
          dispatch(setError(errorMsg));

          const errorMessage = {
            id: `${Date.now()}-error`,
            text: `Error: ${errorMsg}`,
            sender: 'system' as const,
            timestamp: new Date(),
          };
          dispatch(addMessage(errorMessage));
        },
      });
    } catch (err) {
      dispatch(setTyping(false));
      const errorMsg = err instanceof Error ? err.message : 'An error occurred';
      dispatch(setError(errorMsg));

      const errorMessage = {
        id: `${Date.now()}-error`,
        text: `Error: ${errorMsg}`,
        sender: 'system' as const,
        timestamp: new Date(),
      };
      dispatch(addMessage(errorMessage));
    }
  };

  const handleClearChat = () => {
    if (window.confirm('Are you sure you want to clear the chat history?')) {
      dispatch(clearMessages());
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Staple AI - Data Agent</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Your intelligent data assistant</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600 dark:text-gray-400">{user?.email}</span>
            <ThemeToggle />
            <button
              onClick={handleClearChat}
              className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition duration-200 flex items-center space-x-1"
              title="Clear chat history"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              <span>Clear</span>
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition duration-200"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {needsClarification && clarificationAction === 'user_freetext_input' && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border-b border-yellow-200 dark:border-yellow-800 px-6 py-3">
          <div className="flex items-center space-x-2">
            <svg
              className="w-5 h-5 text-yellow-600 dark:text-yellow-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-sm text-yellow-800 dark:text-yellow-200 font-medium">
              Please provide more details to help me understand your request better.
            </p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4 scrollbar-hide">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center mb-4">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Welcome to Staple AI
            </h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-md">
              Your intelligent data assistant. Ask me to search, analyze, or explore your documents and data.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.sender === 'user'
                ? 'justify-end'
                : message.sender === 'system'
                ? 'justify-center'
                : 'justify-start'
            }`}
          >
            <div
              className={`${
                message.sender === 'system' ? 'max-w-[85%]' : 'max-w-[70%]'
              } rounded-2xl px-4 py-3 ${
                message.sender === 'user'
                  ? 'bg-primary-600 text-white'
                  : message.sender === 'system'
                  ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 border border-yellow-200 dark:border-yellow-800'
                  : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700'
              }`}
            >
              <p className="text-sm leading-relaxed">{message.text}</p>
              <p
                className={`text-xs mt-1 ${
                  message.sender === 'user'
                    ? 'text-primary-100'
                    : message.sender === 'system'
                    ? 'text-yellow-600 dark:text-yellow-400'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {new Date(message.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-4">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto">
          <div className="flex items-end space-x-4">
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(e);
                  }
                }}
                placeholder={
                  needsClarification
                    ? 'Please provide more details...'
                    : 'Type your message...'
                }
                rows={1}
                className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition duration-200 outline-none resize-none"
                style={{ minHeight: '48px', maxHeight: '120px' }}
              />
            </div>
            <button
              type="submit"
              disabled={!input.trim()}
              className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed text-white p-3 rounded-xl transition duration-200 transform hover:scale-105 active:scale-95 shadow-lg"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;
