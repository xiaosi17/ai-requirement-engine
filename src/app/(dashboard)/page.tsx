'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Send, Loader2, Sparkles, CheckCircle, Zap, MessageSquare, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { fetchWithAuth } from '@/lib/api';
import { useUser } from '@/contexts/UserContext';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  type?: 'requirement' | 'answer';
}

export default function RequirementSubmissionPage() {
  const { user, setAuthDialogOpen } = useUser();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentContent, setCurrentContent] = useState('');
  const [title, setTitle] = useState('');

  const handleGenerate = async () => {
    if (!input.trim()) return;

    setIsGenerating(true);
    const userMessage = input.trim();
    setInput('');

    const newMessages: Message[] = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);

    if (messages.length === 0) {
      setTitle(userMessage.slice(0, 50) + (userMessage.length > 50 ? '...' : ''));
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      if (!response.ok) throw new Error('Failed to generate response');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                assistantContent += data.content;
                setCurrentContent(assistantContent);
              }
              if (data.done) break;
            }
          }
        }
      }

      // 判断响应类型
      const isRequirement = assistantContent.includes('需求概述') || 
                           assistantContent.includes('【需求概述】') ||
                           assistantContent.includes('功能需求');
      
      setMessages([...newMessages, { 
        role: 'assistant', 
        content: assistantContent,
        type: isRequirement ? 'requirement' : 'answer'
      }]);
      setCurrentContent('');
    } catch (error) {
      console.error('Error:', error);
      toast.error('生成失败，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.error('请先登录');
      setAuthDialogOpen(true);
      return;
    }

    if (messages.length === 0 || !title) {
      toast.error('请先生成需求文档');
      return;
    }

    try {
      const lastAssistantMessage = messages.findLast(m => m.role === 'assistant');
      const description = lastAssistantMessage?.content || '';

      const response = await fetchWithAuth('/api/requirements', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          originalPrompt: messages[0]?.content || '',
          conversationHistory: messages,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '提交失败');
      }

      const data = await response.json();
      toast.success('需求提交成功！');

      setMessages([]);
      setTitle('');
      setInput('');
      setCurrentContent('');
    } catch (error) {
      console.error('Error:', error);
      toast.error('提交失败，请重试');
    }
  };

  const getLastMessageType = () => {
    const lastMessage = messages.findLast(m => m.role === 'assistant');
    return lastMessage?.type;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <Card className="border-2 shadow-xl bg-gradient-to-br from-white to-blue-50/50 dark:from-slate-900 dark:to-blue-950/50">
        <CardHeader className="border-b bg-gradient-to-r from-blue-500/5 to-indigo-500/5">
          <CardTitle className="flex items-center gap-3 text-2xl">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            智能需求生成
          </CardTitle>
          <CardDescription className="text-base">
            告诉我你的需求想法，或咨询任何问题，我会帮你！
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 p-6">
          {/* 输入区域 */}
          <div className="space-y-4">
            <div className="relative">
              <Textarea
                placeholder="在这里输入你的需求或问题...&#10;例如：我想做一个在线文档协作平台&#10;或者：什么是微服务架构？"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleGenerate();
                  }
                }}
                disabled={isGenerating}
                rows={4}
                className="resize-none text-base border-2 focus:border-blue-500 transition-colors duration-200"
              />
              {input && (
                <div className="absolute bottom-3 right-3">
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating || !input.trim()}
                    size="sm"
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 shadow-lg"
                  >
                    {isGenerating ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> 生成中...</>
                    ) : (
                      <><Send className="w-4 h-4 mr-2" /> 发送</>
                    )}
                  </Button>
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground text-center">
              按 Enter 发送，Shift + Enter 换行
            </p>
          </div>

          {/* 对话历史 */}
          {messages.length > 0 && (
            <div className="space-y-6 mt-8 pt-8 border-t">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-blue-600" />
                  对话记录
                </h3>
                <div className="flex items-center gap-2">
                  {getLastMessageType() === 'requirement' && (
                    <Badge variant="default" className="bg-gradient-to-r from-green-500 to-emerald-500">
                      <CheckCircle className="w-3 h-3 mr-1" /> 需求文档
                    </Badge>
                  )}
                  {getLastMessageType() === 'answer' && (
                    <Badge variant="secondary" className="bg-gradient-to-r from-blue-500 to-indigo-500">
                      <AlertCircle className="w-3 h-3 mr-1" /> 问题回答
                    </Badge>
                  )}
                </div>
              </div>
              
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-5 shadow-lg ${
                        message.role === 'user'
                          ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white'
                          : message.type === 'requirement'
                          ? 'bg-gradient-to-br from-white to-green-50 dark:from-slate-800 dark:to-green-950/30 border-2 border-green-200 dark:border-green-800'
                          : 'bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-blue-950/30 border-2 border-blue-200 dark:border-blue-800'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        {message.role === 'user' ? (
                          <><div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center"><span className="text-xs">👤</span></div><span className="font-medium text-sm">你</span></>
                        ) : (
                          <><div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center"><Sparkles className="w-3 h-3 text-white" /></div><span className="font-medium text-sm">AI 助手</span></>
                        )}
                      </div>
                      <div className="whitespace-pre-wrap text-sm leading-relaxed">
                        {message.content}
                      </div>
                    </div>
                  </div>
                ))}
                {currentContent && (
                  <div className="flex justify-start">
                    <div className="max-w-[85%] rounded-2xl p-5 shadow-lg bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-blue-950/30 border-2 border-blue-200 dark:border-blue-800">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                          <Sparkles className="w-3 h-3 text-white" />
                        </div>
                        <span className="font-medium text-sm">AI 助手</span>
                      </div>
                      <div className="whitespace-pre-wrap text-sm leading-relaxed">
                        {currentContent}
                        <Loader2 className="w-4 h-4 animate-spin inline ml-2" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 提交按钮 */}
              <div className="flex justify-center gap-3 mt-6 pt-6 border-t">
                <Button 
                  variant="outline" 
                  onClick={() => setMessages([])}
                  className="border-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  重新开始
                </Button>
                {getLastMessageType() === 'requirement' && (
                  <Button 
                    onClick={handleSubmit} 
                    className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg"
                  >
                    <CheckCircle className="w-4 h-4" />
                    确认提交需求
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Badge({ children, variant, className }: { children: React.ReactNode; variant?: string; className?: string }) {
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${className}`}>
      {children}
    </div>
  );
}
