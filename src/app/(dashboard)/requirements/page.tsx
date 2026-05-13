'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Code2, Play, CheckCircle, Clock, Loader2, Eye, Zap, Filter, XCircle, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import { fetchWithAuth } from '@/lib/api';
import { useUser } from '@/contexts/UserContext';

interface Requirement {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'developing' | 'reviewing' | 'completed';
  originalPrompt: string;
  conversationHistory: any[];
  developerId?: string;
  creatorId?: string; // 添加发布人ID
  delivery?: any;
  reviewerId?: string;
  reviewedAt?: string;
  reviewComment?: string;
  createdAt: string;
  updatedAt?: string;
}

export default function RequirementsPage() {
  const { user, setAuthDialogOpen } = useUser();
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [userMap, setUserMap] = useState<Record<string, string>>({}); // 用户ID到用户名的映射
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'pending' | 'developing' | 'reviewing' | 'completed'>('all');
  const [selectedRequirement, setSelectedRequirement] = useState<Requirement | null>(null);
  const [developerId, setDeveloperId] = useState('');
  const [isStarting, setIsStarting] = useState(false);
  const [deliveryText, setDeliveryText] = useState('');
  const [isCompleting, setIsCompleting] = useState(false);
  const [reviewComment, setReviewComment] = useState('');
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  const fetchRequirements = async () => {
    try {
      setLoading(true);
      const statusParam = selectedStatus === 'all' ? '' : `?status=${selectedStatus}`;
      const response = await fetchWithAuth(`/api/requirements${statusParam}`);
      if (!response.ok) throw new Error('Failed to fetch requirements');
      const data = await response.json();
      setRequirements(data);

      // 创建用户映射表
      const userIds = new Set<string>();
      data.forEach((req: Requirement) => {
        if (req.creatorId) userIds.add(req.creatorId);
        if (req.developerId) userIds.add(req.developerId);
        if (req.reviewerId) userIds.add(req.reviewerId);
      });

      // 获取用户信息
      const userInfo: Record<string, string> = {};
      for (const userId of userIds) {
        // 如果是当前用户，直接使用
        if (userId === user?.id) {
          userInfo[userId] = user.username;
        } else {
          // 从已有需求中查找用户名
          const reqWithUser = data.find((r: Requirement) => 
            (r.creatorId === userId || r.developerId === userId || r.reviewerId === userId)
          );
          // 暂时使用UUID，后续可以通过API获取用户信息
          userInfo[userId] = userId.slice(0, 8); // 显示UUID的前8位
        }
      }
      setUserMap(userInfo);
    } catch (error) {
      console.error('Error:', error);
      toast.error('获取需求列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequirements();
  }, [selectedStatus]);

  const handleStartDevelopment = async () => {
    if (!user) {
      toast.error('请先登录');
      setAuthDialogOpen(true);
      return;
    }

    if (!selectedRequirement) {
      toast.error('请选择需求');
      return;
    }

    try {
      setIsStarting(true);
      const response = await fetchWithAuth(`/api/requirements/${selectedRequirement.id}/start-development`, {
        method: 'POST',
        body: JSON.stringify({ developerId: user.id }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '启动开发失败');
      }

      toast.success('开发已开始！');
      setSelectedRequirement(null);
      setDeveloperId('');
      fetchRequirements();
    } catch (error) {
      console.error('Error:', error);
      toast.error('启动开发失败: ' + (error as Error).message);
    } finally {
      setIsStarting(false);
    }
  };

  const handleCompleteRequirement = async () => {
    if (!user) {
      toast.error('请先登录');
      setAuthDialogOpen(true);
      return;
    }

    if (!selectedRequirement) {
      toast.error('请选择需求');
      return;
    }

    // 检查是否为当前用户开发的需求
    if (selectedRequirement.developerId !== user.id) {
      toast.error('只有当前开发者可以提交交付成果');
      return;
    }

    if (!deliveryText.trim()) {
      toast.error('请填写交付内容');
      return;
    }

    try {
      setIsCompleting(true);
      const response = await fetchWithAuth(`/api/requirements/${selectedRequirement.id}/complete`, {
        method: 'POST',
        body: JSON.stringify({
          delivery: {
            content: deliveryText,
            completedAt: new Date().toISOString(),
          },
        }),
      });

      if (!response.ok) throw new Error('完成需求失败');

      toast.success('需求已完成，待验收！');
      setSelectedRequirement(null);
      setDeliveryText('');
      fetchRequirements();
    } catch (error) {
      console.error('Error:', error);
      toast.error('完成需求失败: ' + (error as Error).message);
    } finally {
      setIsCompleting(false);
    }
  };

  const handleApproveRequirement = async () => {
    if (!user) {
      toast.error('请先登录');
      setAuthDialogOpen(true);
      return;
    }

    if (!selectedRequirement) {
      toast.error('请选择需求');
      return;
    }

    // 检查是否为当前用户创建的需求
    if (selectedRequirement.creatorId !== user.id) {
      toast.error('只有创建者可以验收');
      return;
    }

    try {
      setIsApproving(true);
      const response = await fetchWithAuth(`/api/requirements/${selectedRequirement.id}/approve`, {
        method: 'POST',
        body: JSON.stringify({
          reviewComment,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '验收失败');
      }

      toast.success('验收通过！');
      setSelectedRequirement(null);
      setReviewComment('');
      fetchRequirements();
    } catch (error) {
      console.error('Error:', error);
      toast.error('验收失败: ' + (error as Error).message);
    } finally {
      setIsApproving(false);
    }
  };

  const handleRejectRequirement = async () => {
    if (!user) {
      toast.error('请先登录');
      setAuthDialogOpen(true);
      return;
    }

    if (!selectedRequirement) {
      toast.error('请选择需求');
      return;
    }

    // 检查是否为当前用户创建的需求
    if (selectedRequirement.creatorId !== user.id) {
      toast.error('只有创建者可以验收');
      return;
    }

    try {
      setIsRejecting(true);
      const response = await fetchWithAuth(`/api/requirements/${selectedRequirement.id}/reject`, {
        method: 'POST',
        body: JSON.stringify({
          reviewComment,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '操作失败');
      }

      toast.success('已拒绝，需求已返回开发中');
      setSelectedRequirement(null);
      setReviewComment('');
      fetchRequirements();
    } catch (error) {
      console.error('Error:', error);
      toast.error('操作失败: ' + (error as Error).message);
    } finally {
      setIsRejecting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="outline" className="gap-1 border-2 border-orange-300 dark:border-orange-700 bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300">
            <Clock className="w-3 h-3" /> 待开发
          </Badge>
        );
      case 'developing':
        return (
          <Badge className="gap-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700">
            <Play className="w-3 h-3" /> 开发中
          </Badge>
        );
      case 'reviewing':
        return (
          <Badge variant="outline" className="gap-1 border-2 border-purple-300 dark:border-purple-700 bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300">
            <Zap className="w-3 h-3" /> 待验收
          </Badge>
        );
      case 'completed':
        return (
          <Badge variant="secondary" className="gap-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white">
            <CheckCircle className="w-3 h-3" /> 已完成
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN');
  };

  return (
    <div className="space-y-8">
      <Card className="border-2 shadow-xl bg-gradient-to-br from-white to-indigo-50/50 dark:from-slate-900 dark:to-indigo-950/50">
        <CardHeader className="border-b bg-gradient-to-r from-indigo-500/5 to-purple-500/5">
          <CardTitle className="flex items-center gap-3 text-2xl">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg shadow-lg">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            需求列表
          </CardTitle>
          <CardDescription className="text-base">
            按状态筛选需求，查看详情并开始开发
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <Tabs
            value={selectedStatus}
            onValueChange={(v) => setSelectedStatus(v as any)}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-5 bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-900 p-1">
              <TabsTrigger 
                value="all"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-purple-600 data-[state=active]:text-white"
              >
                全部
              </TabsTrigger>
              <TabsTrigger 
                value="pending"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-600 data-[state=active]:text-white"
              >
                待开发
              </TabsTrigger>
              <TabsTrigger 
                value="developing"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-600 data-[state=active]:text-white"
              >
                开发中
              </TabsTrigger>
              <TabsTrigger 
                value="reviewing"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-600 data-[state=active]:text-white"
              >
                待验收
              </TabsTrigger>
              <TabsTrigger 
                value="completed"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-600 data-[state=active]:text-white"
              >
                已完成
              </TabsTrigger>
            </TabsList>

            <TabsContent value={selectedStatus} className="mt-8">
              {loading ? (
                <div className="flex justify-center py-16">
                  <Loader2 className="w-12 h-12 animate-spin text-indigo-500" />
                </div>
              ) : requirements.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center">
                    <Zap className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground text-lg">暂无需求</p>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {requirements.map((req) => (
                    <Card 
                      key={req.id} 
                      className="flex flex-col border-2 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950"
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <CardTitle className="text-lg line-clamp-2 font-semibold">
                            {req.title}
                          </CardTitle>
                          {getStatusBadge(req.status)}
                        </div>
                        <CardDescription className="text-xs flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(req.createdAt)}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex-1 flex flex-col">
                        <p className="text-sm text-muted-foreground line-clamp-3 mb-4 leading-relaxed">
                          {req.description}
                        </p>
                        {req.developerId && (
                          <div className="mb-4 text-xs bg-blue-50 dark:bg-blue-950/30 px-2 py-1 rounded">
                            <span className="text-blue-700 dark:text-blue-300">开发者: {userMap[req.developerId] || req.developerId.slice(0, 8)}</span>
                          </div>
                        )}
                        <div className="mt-auto flex gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1 border-2 hover:bg-indigo-50 dark:hover:bg-indigo-950/30"
                                onClick={() => {
                                  setSelectedRequirement(req);
                                  setDeveloperId('');
                                  setDeliveryText('');
                                }}
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                查看详情
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle className="text-2xl">{req.title}</DialogTitle>
                                <DialogDescription className="flex items-center gap-3">
                                  {getStatusBadge(req.status)}
                                  {req.developerId && (
                                    <span className="text-sm">开发者: {userMap[req.developerId] || req.developerId.slice(0, 8)}</span>
                                  )}
                                  {req.status === 'developing' && (
                                    <span className="text-sm text-blue-600 dark:text-blue-400">正在开发中，请等待交付...</span>
                                  )}
                                  {req.status === 'reviewing' && (
                                    <span className="text-sm text-purple-600 dark:text-purple-400">等待验收，请验收交付成果</span>
                                  )}
                                  {req.status === 'completed' && (
                                    <span className="text-sm text-green-600 dark:text-green-400">已验收通过并完成交付</span>
                                  )}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-6">
                                <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 p-4 rounded-lg">
                                  <Label className="text-base font-semibold mb-2 block">原始需求</Label>
                                  <p className="text-sm text-muted-foreground">
                                    {req.originalPrompt}
                                  </p>
                                </div>
                                <div>
                                  <Label className="text-base font-semibold mb-2 block">需求文档</Label>
                                  <div className="text-sm whitespace-pre-wrap bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                                    {req.description}
                                  </div>
                                </div>

                                {req.status === 'developing' && (
                                  <div className="border-t pt-6 space-y-4">
                                    <Label className="text-base font-semibold">提交交付成果</Label>
                                    <Textarea
                                      placeholder="请填写交付内容，包括产品说明、使用方式等..."
                                      value={deliveryText}
                                      onChange={(e) => setDeliveryText(e.target.value)}
                                      className="min-h-[150px] border-2"
                                    />
                                    <Button
                                      onClick={handleCompleteRequirement}
                                      disabled={isCompleting || !deliveryText.trim()}
                                      className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                                    >
                                      {isCompleting ? (
                                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> 提交中...</>
                                      ) : (
                                        <><CheckCircle className="w-4 h-4 mr-2" /> 完成开发</>
                                      )}
                                    </Button>
                                  </div>
                                )}

                                {req.status === 'reviewing' && req.delivery && (
                                  <div className="border-t pt-6 space-y-4">
                                    <div>
                                      <Label className="text-base font-semibold mb-2 block">交付内容</Label>
                                      <div className="text-sm whitespace-pre-wrap bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 p-4 rounded-lg border border-purple-200 dark:border-purple-800">
                                        {req.delivery.content}
                                      </div>
                                    </div>
                                    <div>
                                      <Label htmlFor="reviewComment" className="text-base font-semibold">验收意见</Label>
                                      <Textarea
                                        id="reviewComment"
                                        placeholder="请输入验收意见（选填）"
                                        value={reviewComment}
                                        onChange={(e) => setReviewComment(e.target.value)}
                                        className="mt-2 border-2 min-h-[100px]"
                                      />
                                    </div>
                                    <div className="flex gap-2">
                                      <Button
                                        onClick={handleApproveRequirement}
                                        disabled={isApproving}
                                        className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                                      >
                                        {isApproving ? (
                                          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> 提交中...</>
                                        ) : (
                                          <><CheckCircle className="w-4 h-4 mr-2" /> 验收通过</>
                                        )}
                                      </Button>
                                      <Button
                                        onClick={handleRejectRequirement}
                                        disabled={isRejecting}
                                        variant="outline"
                                        className="flex-1 border-2 hover:bg-red-50 dark:hover:bg-red-950/30"
                                      >
                                        {isRejecting ? (
                                          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> 提交中...</>
                                        ) : (
                                          <><XCircle className="w-4 h-4 mr-2" /> 拒绝验收</>
                                        )}
                                      </Button>
                                    </div>
                                  </div>
                                )}

                                {req.status === 'completed' && req.delivery && (
                                  <div className="border-t pt-6 space-y-4">
                                    <div>
                                      <Label className="text-base font-semibold mb-2 block">交付内容</Label>
                                      <div className="text-sm whitespace-pre-wrap bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 p-4 rounded-lg border border-green-200 dark:border-green-800">
                                        {req.delivery.content}
                                      </div>
                                    </div>
                                    {req.reviewerId && (
                                      <div className="bg-green-50 dark:bg-green-950/30 p-3 rounded-lg">
                                        <p className="text-xs text-green-700 dark:text-green-400 mb-1">验收人: {userMap[req.reviewerId] || req.reviewerId}</p>
                                        <p className="text-xs text-green-700 dark:text-green-400">
                                          验收时间: {req.reviewedAt ? new Date(req.reviewedAt).toLocaleString('zh-CN') : '未知'}
                                        </p>
                                        {req.reviewComment && (
                                          <p className="text-xs text-green-700 dark:text-green-400 mt-2">
                                            验收意见: {req.reviewComment}
                                          </p>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>

                          {req.status === 'pending' && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  size="sm" 
                                  className="flex-1 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 shadow-lg"
                                  onClick={() => {
                                    if (!user) {
                                      setAuthDialogOpen(true);
                                      return;
                                    }
                                    setSelectedRequirement(req);
                                    setDeveloperId('');
                                  }}
                                >
                                  <Play className="w-4 h-4 mr-2" />
                                  开始开发
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>开始开发</DialogTitle>
                                  <DialogDescription>
                                    确认要开始开发此需求吗？
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div className="bg-blue-50 dark:bg-blue-950/30 p-3 rounded-lg">
                                    <p className="text-sm text-blue-700 dark:text-blue-300">
                                      开发者: {user?.username}
                                    </p>
                                  </div>
                                  <Button
                                    onClick={handleStartDevelopment}
                                    disabled={isStarting}
                                    className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                                  >
                                    {isStarting ? (
                                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> 启动中...</>
                                    ) : (
                                      <><Play className="w-4 h-4 mr-2" /> 确认开始</>
                                    )}
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}

                          {!user && req.status === 'pending' && (
                            <Button
                              size="sm"
                              className="flex-1 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 shadow-lg"
                              onClick={() => setAuthDialogOpen(true)}
                            >
                              <LogIn className="w-4 h-4 mr-2" />
                              登录接单
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
