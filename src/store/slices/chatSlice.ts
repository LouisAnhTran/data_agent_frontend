import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot' | 'system';
  timestamp: Date;
  messageType?: string;
}

interface ChatState {
  messages: Message[];
  isTyping: boolean;
  threadId: string | null;
  nextNode: string | null;
  needsClarification: boolean;
  clarificationAction: string | null;
  error: string | null;
}

const initialState: ChatState = {
  messages: [],
  isTyping: false,
  threadId: null,
  nextNode: null,
  needsClarification: false,
  clarificationAction: null,
  error: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addMessage: (state, action: PayloadAction<Message>) => {
      state.messages.push(action.payload);
    },
    setTyping: (state, action: PayloadAction<boolean>) => {
      state.isTyping = action.payload;
    },
    setThreadId: (state, action: PayloadAction<string>) => {
      state.threadId = action.payload;
    },
    setNeedsClarification: (state, action: PayloadAction<{ needs: boolean; action: string | null; nextNode?: string | null }>) => {
      state.needsClarification = action.payload.needs;
      state.clarificationAction = action.payload.action;
      if (action.payload.nextNode !== undefined) {
        state.nextNode = action.payload.nextNode;
      }
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearMessages: (state) => {
      state.messages = [];
      state.threadId = null;
      state.nextNode = null;
      state.needsClarification = false;
      state.clarificationAction = null;
      state.error = null;
    },
  },
});

export const {
  addMessage,
  setTyping,
  setThreadId,
  setNeedsClarification,
  setError,
  clearMessages
} = chatSlice.actions;
export default chatSlice.reducer;
