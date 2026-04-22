import { useState } from 'react';
import { MessageSquare, Send, X, Sparkles, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate?: (content: string) => void;
  context?: string;
}

export function AssistantDrawer({ isOpen, onClose, onGenerate, context }: AssistantDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `I'm your QA Assistant. I can help you generate clarification questions, requirements, test strategies, and test cases based on your PRD. ${context ? `Currently working on: ${context}` : 'How can I help you today?'}`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    // Simulate AI response (stub)
    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: generateStubResponse(input, context),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    }, 1000);
  };

  const generateStubResponse = (userInput: string, ctx?: string): string => {
    const lowerInput = userInput.toLowerCase();
    
    if (lowerInput.includes('clarification') || lowerInput.includes('question')) {
      return `Based on the PRD, here are some clarification questions I'd suggest:\n\n1. What are the expected user roles and their permissions?\n2. What are the performance requirements for the main features?\n3. Are there any specific security compliance requirements?\n4. What browsers/devices should be supported?\n\nWould you like me to add these to the Clarifications log?`;
    }
    
    if (lowerInput.includes('requirement')) {
      return `I can generate requirements from the PRD. Here's a sample:\n\n**REQ-001**: The system shall allow users to authenticate via email and password\n**REQ-002**: The system shall display a dashboard after successful login\n**REQ-003**: The system shall support file uploads up to 10MB\n\nShall I generate more requirements based on specific sections?`;
    }
    
    if (lowerInput.includes('test') && lowerInput.includes('case')) {
      return `Here are suggested test cases:\n\n**TC-001**: Verify successful login with valid credentials\n**TC-002**: Verify error message for invalid password\n**TC-003**: Verify session timeout after inactivity\n\nWould you like me to add these to the Test Cases section?`;
    }
    
    if (lowerInput.includes('strategy')) {
      return `I can help create a test strategy. Key sections to consider:\n\n- **Scope**: Define what's in/out of testing\n- **Test Types**: Unit, Integration, E2E, Performance\n- **Environments**: Dev, Staging, Production\n- **Entry/Exit Criteria**: Quality gates\n\nShall I generate a full strategy document?`;
    }
    
    return `I understand you're asking about "${userInput}". In the full version, I would analyze your PRD and provide intelligent suggestions. For now, try asking me about:\n\n• Generating clarification questions\n• Creating requirements\n• Building a test strategy\n• Writing test cases`;
  };

  if (!isOpen) return null;

  return (
    <div className="w-96 bg-card border-l border-border flex flex-col h-full animate-slide-in-right">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">QA Assistant</h3>
            <p className="text-xs text-muted-foreground">AI-powered helper</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex gap-3',
                message.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {message.role === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
              )}
              <div
                className={cn(
                  'max-w-[80%] rounded-lg px-3 py-2 text-sm',
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                )}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-border">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything..."
            className="flex-1"
          />
          <Button type="submit" size="icon">
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}

export function AssistantToggle({ onClick }: { onClick: () => void }) {
  return (
    <Button
      onClick={onClick}
      className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg btn-gradient"
      size="icon"
    >
      <MessageSquare className="w-6 h-6" />
    </Button>
  );
}
