'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CheckCircle, Package, Loader2, Download, Trophy, Star } from 'lucide-react';
import { toast } from 'sonner';
import { fetchWithAuth } from '@/lib/api';

interface Requirement {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'developing' | 'reviewing' | 'completed';
  originalPrompt: string;
  developerId?: string;
  reviewerId?: string;
  reviewedAt?: string;
  reviewComment?: string;
  delivery?: any;
  createdAt: string;
  updatedAt?: string;
}

export default function DeliveryPage() {
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [userMap, setUserMap] = useState<Record<string, string>>({}); // 用户ID到用户名的映射

  const fetchCompletedRequirements = async () => {
    try {
      setLoading(true);
      const response = await fetchWithAuth('/api/requirements?status=completed');
      if (!response.ok) throw new Error('Failed to fetch completed requirements');
      const data = await response.json();
      setRequirements(data);

      // 创建用户映射表
      const userIds = new Set<string>();
      data.forEach((req: Requirement) => {
        if (req.developerId) userIds.add(req.developerId);
        if (req.reviewerId) userIds.add(req.reviewerId);
      });

      // 获取用户信息
      const userInfo: Record<string, string> = {};
      for (const userId of userIds) {
        // 暂时使用UUID的前8位
        userInfo[userId] = userId.slice(0, 8);
      }
      setUserMap(userInfo);
    } catch (error) {
      console.error('Error:', error);
      toast.error('获取交付列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompletedRequirements();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN');
  };

  const handleDownload = (content: string, title: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title}-交付文档.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    toast.success('下载成功');
  };

  return (
    <div className="space-y-8">
      <Card className="border-2 shadow-xl bg-gradient-to-br from-white to-emerald-50/50 dark:from-slate-900 dark:to-emerald-950/50">
        <CardHeader className="border-b bg-gradient-to-r from-emerald-500/5 to-green-500/5">
          <CardTitle className="flex items-center gap-3 text-2xl">
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-green-600 rounded-lg shadow-lg">
              <Package className="w-5 h-5 text-white" />
            </div>
            交付列表
          </CardTitle>
          <CardDescription className="text-base">
            浏览已完成的需求和交付成果
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-12 h-12 animate-spin text-emerald-500" />
            </div>
          ) : requirements.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-emerald-100 to-green-100 dark:from-emerald-900 dark:to-green-900 flex items-center justify-center">
                <Trophy className="w-10 h-10 text-emerald-400" />
              </div>
              <p className="text-muted-foreground text-lg">暂无已完成的需求</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {requirements.map((req) => (
                <Card 
                  key={req.id} 
                  className="flex flex-col border-2 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-white to-emerald-50/50 dark:from-slate-900 dark:to-emerald-950/30"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <CardTitle className="text-lg line-clamp-2 font-semibold">
                        {req.title}
                      </CardTitle>
                      <Badge className="gap-1 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 shadow">
                        <CheckCircle className="w-3 h-3" /> 已交付
                      </Badge>
                    </div>
                    <CardDescription className="text-xs flex items-center gap-1">
                      <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                      交付时间: {req.delivery?.completedAt ? formatDate(req.delivery.completedAt) : formatDate(req.updatedAt || req.createdAt)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col">
                    <div className="text-sm text-muted-foreground space-y-2 mb-4">
                      <p className="line-clamp-2 flex items-start gap-1">
                        <span className="font-semibold text-foreground">需求:</span>
                        {req.originalPrompt}
                      </p>
                      {req.developerId && (
                        <p className="flex items-center gap-1">
                          <span className="font-semibold text-foreground">开发者:</span>
                          {userMap[req.developerId] || req.developerId}
                        </p>
                      )}
                    </div>
                    <div className="mt-auto flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1 border-2 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                          >
                            查看详情
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-5xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle className="text-2xl">{req.title}</DialogTitle>
                            <DialogDescription className="flex items-center gap-3">
                              <Badge className="gap-1 bg-gradient-to-r from-emerald-500 to-green-600 text-white">
                                <CheckCircle className="w-3 h-3" /> 已交付
                              </Badge>
                              {req.developerId && (
                                <span className="text-sm">开发者: {userMap[req.developerId] || req.developerId}</span>
                              )}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-6">
                            {/* 需求信息 */}
                            <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 p-6 rounded-lg">
                              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <div className="p-1.5 bg-blue-500 rounded">
                                  <Package className="w-4 h-4 text-white" />
                                </div>
                                需求信息
                              </h3>
                              <div className="space-y-3 text-sm">
                                <div className="bg-white dark:bg-slate-800 p-3 rounded">
                                  <p className="text-xs text-muted-foreground mb-1">原始需求</p>
                                  <p className="font-medium">{req.originalPrompt}</p>
                                </div>
                                <div className="bg-white dark:bg-slate-800 p-3 rounded">
                                  <p className="text-xs text-muted-foreground mb-1">需求文档</p>
                                  <div className="whitespace-pre-wrap max-h-60 overflow-y-auto">
                                    {req.description}
                                  </div>
                                </div>
                                {req.developerId && (
                                  <div className="bg-blue-50 dark:bg-blue-950/30 p-3 rounded">
                                    <p className="text-xs text-blue-600 dark:text-blue-400 mb-1">开发者</p>
                                    <p className="font-semibold text-blue-700 dark:text-blue-300">{userMap[req.developerId] || req.developerId}</p>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* 交付内容 */}
                            <div className="border-t pt-6">
                              <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold flex items-center gap-2">
                                  <div className="p-1.5 bg-gradient-to-br from-emerald-500 to-green-600 rounded">
                                    <CheckCircle className="w-4 h-4 text-white" />
                                  </div>
                                  交付内容
                                </h3>
                                {req.delivery?.content && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleDownload(req.delivery.content, req.title)}
                                    className="gap-2 border-2 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                                  >
                                    <Download className="w-4 h-4" />
                                    下载文档
                                  </Button>
                                )}
                              </div>
                              {req.delivery?.content ? (
                                <div className="whitespace-pre-wrap bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30 p-6 rounded-lg border-2 border-emerald-200 dark:border-emerald-800 text-sm shadow-inner">
                                  {req.delivery.content}
                                </div>
                              ) : (
                                <div className="text-center py-8 bg-muted rounded-lg">
                                  <p className="text-muted-foreground">暂无交付内容</p>
                                </div>
                              )}
                            </div>

                            {/* 验收信息 */}
                            {req.reviewerId && (
                              <div className="border-t pt-6">
                                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                  <div className="p-1.5 bg-gradient-to-br from-purple-500 to-pink-600 rounded">
                                    <CheckCircle className="w-4 h-4 text-white" />
                                  </div>
                                  验收信息
                                </h3>
                                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 p-6 rounded-lg border-2 border-green-200 dark:border-green-800 text-sm">
                                  <div className="grid gap-3">
                                    <div className="flex items-center gap-2">
                                      <span className="text-muted-foreground">验收人:</span>
                                      <span className="font-semibold text-green-700 dark:text-green-300">{req.reviewerId}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-muted-foreground">验收时间:</span>
                                      <span className="text-green-700 dark:text-green-300">
                                        {req.reviewedAt ? formatDate(req.reviewedAt) : '未知'}
                                      </span>
                                    </div>
                                    {req.reviewComment && (
                                      <div className="mt-3 pt-3 border-t border-green-200 dark:border-green-800">
                                        <p className="text-muted-foreground mb-2">验收意见:</p>
                                        <p className="text-green-700 dark:text-green-300">{req.reviewComment}</p>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </DialogContent>
                      </Dialog>

                      {req.delivery?.content && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDownload(req.delivery.content, req.title)}
                          className="border-2 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
