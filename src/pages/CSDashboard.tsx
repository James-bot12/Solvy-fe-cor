import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { MessageSquare, Phone, Mail, Clock, CheckCircle, AlertCircle, Users, Search, Filter } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

interface SupportTicket {
  id: string;
  user_id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  category: string;
  assigned_to: string | null;
  resolution_notes: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  user_name?: string;
  user_email?: string;
}

const CSDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [filter, setFilter] = useState({
    status: 'all',
    priority: 'all',
    category: 'all'
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [responseText, setResponseText] = useState('');

  // Mock data for now
  const mockTickets: SupportTicket[] = [
    {
      id: 'CS-001',
      user_id: 'user1',
      title: 'Assignment Upload Issue',
      description: '과제 업로드 시 오류가 발생합니다. 파일이 업로드되지 않아요.',
      priority: 'high',
      status: 'open',
      category: 'technical',
      assigned_to: null,
      resolution_notes: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      resolved_at: null,
      user_name: 'Teacher Kim',
      user_email: 'kim@school.com'
    },
    {
      id: 'CS-002',
      user_id: 'user2',
      title: 'Grade Sync Problem',
      description: '성적이 제대로 동기화되지 않습니다.',
      priority: 'medium',
      status: 'in_progress',
      category: 'grade',
      assigned_to: user?.id || null,
      resolution_notes: null,
      created_at: new Date(Date.now() - 3600000).toISOString(),
      updated_at: new Date().toISOString(),
      resolved_at: null,
      user_name: 'Teacher Lee',
      user_email: 'lee@school.com'
    },
    {
      id: 'CS-003',
      user_id: 'user3',
      title: 'Student Access Issue',
      description: '학생이 로그인할 수 없다고 합니다.',
      priority: 'low',
      status: 'resolved',
      category: 'access',
      assigned_to: user?.id || null,
      resolution_notes: '비밀번호 재설정으로 해결됨',
      created_at: new Date(Date.now() - 7200000).toISOString(),
      updated_at: new Date().toISOString(),
      resolved_at: new Date().toISOString(),
      user_name: 'Student Park',
      user_email: 'park@student.com'
    },
    {
      id: 'CS-004',
      user_id: 'user4',
      title: 'Password Reset Request',
      description: '비밀번호를 재설정하고 싶습니다.',
      priority: 'medium',
      status: 'open',
      category: 'account',
      assigned_to: null,
      resolution_notes: null,
      created_at: new Date(Date.now() - 1800000).toISOString(),
      updated_at: new Date().toISOString(),
      resolved_at: null,
      user_name: 'Teacher Choi',
      user_email: 'choi@school.com'
    }
  ];

  useEffect(() => {
    // In a real app, fetch tickets from database
    setTickets(mockTickets);
    setLoading(false);
  }, []);

  const updateTicketStatus = async (ticketId: string, status: string, resolutionNotes?: string) => {
    try {
      // Mock update - in real app, this would update the database
      setTickets(prev => prev.map(ticket => 
        ticket.id === ticketId 
          ? {
              ...ticket,
              status: status as any,
              assigned_to: user?.id || null,
              updated_at: new Date().toISOString(),
              resolved_at: (status === 'resolved' || status === 'closed') ? new Date().toISOString() : null,
              resolution_notes: resolutionNotes || ticket.resolution_notes
            }
          : ticket
      ));

      setSelectedTicket(null);
      setResponseText('');

      toast({
        title: "티켓 업데이트 완료",
        description: "티켓 상태가 성공적으로 업데이트되었습니다.",
      });
    } catch (error) {
      console.error('Error updating ticket:', error);
      toast({
        title: "업데이트 실패",
        description: "티켓 상태 업데이트에 실패했습니다.",
        variant: "destructive",
      });
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.user_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filter.status === 'all' || ticket.status === filter.status;
    const matchesPriority = filter.priority === 'all' || ticket.priority === filter.priority;
    const matchesCategory = filter.category === 'all' || ticket.category === filter.category;

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      open: { variant: 'destructive' as const, text: '대기중' },
      in_progress: { variant: 'secondary' as const, text: '처리중' },
      resolved: { variant: 'default' as const, text: '해결됨' },
      closed: { variant: 'outline' as const, text: '종료됨' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.open;
    return <Badge variant={config.variant}>{config.text}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      low: { variant: 'outline' as const, text: '낮음' },
      medium: { variant: 'secondary' as const, text: '보통' },
      high: { variant: 'default' as const, text: '높음' },
      urgent: { variant: 'destructive' as const, text: '긴급' }
    };
    
    const config = priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.medium;
    return <Badge variant={config.variant}>{config.text}</Badge>;
  };

  const ticketStats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    in_progress: tickets.filter(t => t.status === 'in_progress').length,
    resolved: tickets.filter(t => t.status === 'resolved').length,
    urgent: tickets.filter(t => t.priority === 'urgent').length
  };

  return (
    <div className="min-h-screen" style={{ 
      backgroundColor: 'hsl(var(--cs-background))', 
      color: 'hsl(var(--cs-foreground))' 
    }}>
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: 'hsl(var(--cs-foreground))' }}>
              CS Dashboard
            </h1>
            <p className="text-lg" style={{ color: 'hsl(var(--cs-muted-foreground))' }}>
              Customer Support Management
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              style={{ 
                backgroundColor: 'hsl(var(--cs-primary))', 
                color: 'hsl(var(--cs-primary-foreground))' 
              }}
            >
              <Phone className="w-4 h-4 mr-2" />
              Call Center
            </Button>
            <Button 
              variant="outline"
              style={{ 
                borderColor: 'hsl(var(--cs-border))', 
                color: 'hsl(var(--cs-foreground))' 
              }}
            >
              <Mail className="w-4 h-4 mr-2" />
              Email Support
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <Card style={{ 
            backgroundColor: 'hsl(var(--cs-card))', 
            borderColor: 'hsl(var(--cs-border))' 
          }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium" style={{ color: 'hsl(var(--cs-muted-foreground))' }}>
                전체 티켓
              </CardTitle>
              <MessageSquare className="h-4 w-4" style={{ color: 'hsl(var(--cs-muted-foreground))' }} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" style={{ color: 'hsl(var(--cs-foreground))' }}>
                {ticketStats.total}
              </div>
            </CardContent>
          </Card>
          
          <Card style={{ 
            backgroundColor: 'hsl(var(--cs-card))', 
            borderColor: 'hsl(var(--cs-border))' 
          }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium" style={{ color: 'hsl(var(--cs-muted-foreground))' }}>
                대기중
              </CardTitle>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {ticketStats.open}
              </div>
            </CardContent>
          </Card>
          
          <Card style={{ 
            backgroundColor: 'hsl(var(--cs-card))', 
            borderColor: 'hsl(var(--cs-border))' 
          }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium" style={{ color: 'hsl(var(--cs-muted-foreground))' }}>
                처리중
              </CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {ticketStats.in_progress}
              </div>
            </CardContent>
          </Card>
          
          <Card style={{ 
            backgroundColor: 'hsl(var(--cs-card))', 
            borderColor: 'hsl(var(--cs-border))' 
          }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium" style={{ color: 'hsl(var(--cs-muted-foreground))' }}>
                해결됨
              </CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {ticketStats.resolved}
              </div>
            </CardContent>
          </Card>
          
          <Card style={{ 
            backgroundColor: 'hsl(var(--cs-card))', 
            borderColor: 'hsl(var(--cs-border))' 
          }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium" style={{ color: 'hsl(var(--cs-muted-foreground))' }}>
                긴급
              </CardTitle>
              <AlertCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {ticketStats.urgent}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Support Tickets Management */}
        <Card style={{ 
          backgroundColor: 'hsl(var(--cs-card))', 
          borderColor: 'hsl(var(--cs-border))' 
        }}>
          <CardHeader>
            <CardTitle style={{ color: 'hsl(var(--cs-foreground))' }}>
              지원 티켓 관리
            </CardTitle>
            <CardDescription style={{ color: 'hsl(var(--cs-muted-foreground))' }}>
              사용자가 제출한 지원 요청을 확인하고 처리하세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* 검색 및 필터 */}
            <div className="flex gap-4 mb-6">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="티켓 검색..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                    style={{ 
                      backgroundColor: 'hsl(var(--cs-background))', 
                      color: 'hsl(var(--cs-foreground))',
                      borderColor: 'hsl(var(--cs-border))'
                    }}
                  />
                </div>
              </div>
              
              <Select value={filter.status} onValueChange={(value) => setFilter(prev => ({...prev, status: value}))}>
                <SelectTrigger className="w-32" style={{ borderColor: 'hsl(var(--cs-border))' }}>
                  <SelectValue placeholder="상태" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">모든 상태</SelectItem>
                  <SelectItem value="open">대기중</SelectItem>
                  <SelectItem value="in_progress">처리중</SelectItem>
                  <SelectItem value="resolved">해결됨</SelectItem>
                  <SelectItem value="closed">종료됨</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filter.priority} onValueChange={(value) => setFilter(prev => ({...prev, priority: value}))}>
                <SelectTrigger className="w-32" style={{ borderColor: 'hsl(var(--cs-border))' }}>
                  <SelectValue placeholder="우선순위" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">모든 우선순위</SelectItem>
                  <SelectItem value="low">낮음</SelectItem>
                  <SelectItem value="medium">보통</SelectItem>
                  <SelectItem value="high">높음</SelectItem>
                  <SelectItem value="urgent">긴급</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 티켓 테이블 */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead style={{ color: 'hsl(var(--cs-foreground))' }}>제목</TableHead>
                  <TableHead style={{ color: 'hsl(var(--cs-foreground))' }}>사용자</TableHead>
                  <TableHead style={{ color: 'hsl(var(--cs-foreground))' }}>상태</TableHead>
                  <TableHead style={{ color: 'hsl(var(--cs-foreground))' }}>우선순위</TableHead>
                  <TableHead style={{ color: 'hsl(var(--cs-foreground))' }}>생성일</TableHead>
                  <TableHead style={{ color: 'hsl(var(--cs-foreground))' }}>작업</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTickets.map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium" style={{ color: 'hsl(var(--cs-foreground))' }}>
                          {ticket.title}
                        </p>
                        <p className="text-sm truncate max-w-xs" style={{ color: 'hsl(var(--cs-muted-foreground))' }}>
                          {ticket.description}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium" style={{ color: 'hsl(var(--cs-foreground))' }}>
                          {ticket.user_name}
                        </p>
                        <p className="text-sm" style={{ color: 'hsl(var(--cs-muted-foreground))' }}>
                          {ticket.user_email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                    <TableCell>{getPriorityBadge(ticket.priority)}</TableCell>
                    <TableCell style={{ color: 'hsl(var(--cs-foreground))' }}>
                      {format(new Date(ticket.created_at), 'PPP', { locale: ko })}
                    </TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedTicket(ticket)}
                            style={{ 
                              borderColor: 'hsl(var(--cs-border))', 
                              color: 'hsl(var(--cs-foreground))' 
                            }}
                          >
                            처리
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>티켓 처리 - {selectedTicket?.title}</DialogTitle>
                          </DialogHeader>
                          {selectedTicket && (
                            <div className="space-y-4">
                              <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                  <Label>사용자</Label>
                                  <p className="text-sm">{selectedTicket.user_name} ({selectedTicket.user_email})</p>
                                </div>
                                <div>
                                  <Label>생성일</Label>
                                  <p className="text-sm">{format(new Date(selectedTicket.created_at), 'PPP', { locale: ko })}</p>
                                </div>
                              </div>
                              
                              <div>
                                <Label>문제 설명</Label>
                                <p className="text-sm bg-gray-50 p-3 rounded mt-1">{selectedTicket.description}</p>
                              </div>
                              
                              <div>
                                <Label htmlFor="response">응답 메시지</Label>
                                <Textarea
                                  id="response"
                                  placeholder="고객에게 보낼 응답을 작성하세요..."
                                  value={responseText}
                                  onChange={(e) => setResponseText(e.target.value)}
                                  rows={4}
                                />
                              </div>
                              
                              <div className="flex gap-2">
                                <Button
                                  onClick={() => updateTicketStatus(selectedTicket.id, 'in_progress')}
                                  variant="outline"
                                >
                                  처리중으로 변경
                                </Button>
                                <Button
                                  onClick={() => updateTicketStatus(selectedTicket.id, 'resolved', responseText)}
                                  disabled={!responseText.trim()}
                                  style={{ 
                                    backgroundColor: 'hsl(var(--cs-primary))', 
                                    color: 'hsl(var(--cs-primary-foreground))' 
                                  }}
                                >
                                  해결됨으로 처리
                                </Button>
                                <Button
                                  onClick={() => updateTicketStatus(selectedTicket.id, 'closed', responseText)}
                                  variant="secondary"
                                >
                                  티켓 종료
                                </Button>
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {filteredTickets.length === 0 && (
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 mx-auto mb-4" style={{ color: 'hsl(var(--cs-muted-foreground))' }} />
                <p style={{ color: 'hsl(var(--cs-muted-foreground))' }}>조건에 맞는 티켓이 없습니다.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card style={{ 
            backgroundColor: 'hsl(var(--cs-card))', 
            borderColor: 'hsl(var(--cs-border))' 
          }}>
            <CardHeader>
              <CardTitle 
                className="flex items-center gap-2"
                style={{ color: 'hsl(var(--cs-foreground))' }}
              >
                <Users className="w-5 h-5" />
                User Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p 
                className="text-sm mb-4"
                style={{ color: 'hsl(var(--cs-muted-foreground))' }}
              >
                Manage user accounts and permissions
              </p>
              <Button 
                className="w-full"
                style={{ 
                  backgroundColor: 'hsl(var(--cs-primary))', 
                  color: 'hsl(var(--cs-primary-foreground))' 
                }}
              >
                Manage Users
              </Button>
            </CardContent>
          </Card>

          <Card style={{ 
            backgroundColor: 'hsl(var(--cs-card))', 
            borderColor: 'hsl(var(--cs-border))' 
          }}>
            <CardHeader>
              <CardTitle 
                className="flex items-center gap-2"
                style={{ color: 'hsl(var(--cs-foreground))' }}
              >
                <MessageSquare className="w-5 h-5" />
                Support Tickets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p 
                className="text-sm mb-4"
                style={{ color: 'hsl(var(--cs-muted-foreground))' }}
              >
                View and manage support requests
              </p>
              <Button 
                className="w-full"
                style={{ 
                  backgroundColor: 'hsl(var(--cs-primary))', 
                  color: 'hsl(var(--cs-primary-foreground))' 
                }}
              >
                View All Tickets
              </Button>
            </CardContent>
          </Card>

          <Card style={{ 
            backgroundColor: 'hsl(var(--cs-card))', 
            borderColor: 'hsl(var(--cs-border))' 
          }}>
            <CardHeader>
              <CardTitle 
                className="flex items-center gap-2"
                style={{ color: 'hsl(var(--cs-foreground))' }}
              >
                <AlertCircle className="w-5 h-5" />
                System Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p 
                className="text-sm mb-4"
                style={{ color: 'hsl(var(--cs-muted-foreground))' }}
              >
                Monitor system health and alerts
              </p>
              <Button 
                className="w-full"
                style={{ 
                  backgroundColor: 'hsl(var(--cs-primary))', 
                  color: 'hsl(var(--cs-primary-foreground))' 
                }}
              >
                Check Status
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CSDashboard;