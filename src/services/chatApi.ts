import { config } from '../config';

export interface StreamMessage {
  type: 'message' | 'complete' | 'human_required' | 'error';
  content?: string;
  message_type?: string;
  thread_id?: string;
  action?: string;
  next_node?: string;
  error?: string;
}

export interface ChatStreamCallbacks {
  onMessage: (message: StreamMessage) => void;
  onComplete: (data: StreamMessage) => void;
  onHumanRequired: (data: StreamMessage) => void;
  onError: (error: string) => void;
}

export class ChatApiService {
  private abortController: AbortController | null = null;

  async streamChat(
    userQuery: string,
    threadId: string | null,
    nextNode: string | null,
    callbacks: ChatStreamCallbacks
  ): Promise<void> {
    this.abortController = new AbortController();

    try {
      const requestBody: {
        user_query: string;
        thread_id: string | null;
        next_node?: string;
      } = {
        user_query: userQuery,
        thread_id: threadId,
      };

      if (nextNode) {
        requestBody.next_node = nextNode;
      }

      const response = await fetch(`${config.apiBaseUrl}/api/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: this.abortController.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Failed to get response reader');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            try {
              const message: StreamMessage = JSON.parse(data);

              switch (message.type) {
                case 'message':
                  callbacks.onMessage(message);
                  break;
                case 'complete':
                  callbacks.onComplete(message);
                  break;
                case 'human_required':
                  callbacks.onHumanRequired(message);
                  break;
                case 'error':
                  callbacks.onError(message.error || 'Unknown error');
                  break;
              }
            } catch (e) {
              console.error('Failed to parse SSE message:', e);
            }
          }
        }
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          console.log('Stream aborted');
          return;
        }
        callbacks.onError(error.message);
      } else {
        callbacks.onError('Unknown error occurred');
      }
    }
  }

  abort(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }
}

export const chatApiService = new ChatApiService();
