import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { History, ArrowDownCircle } from 'lucide-react';
import { UsageLog } from '@/services/profileService';

interface TokenUsageHistoryProps {
    history: UsageLog[];
}

export function TokenUsageHistory({ history }: TokenUsageHistoryProps) {
    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <History className="h-5 w-5 text-gray-500" />
                    <div>
                        <CardTitle>토큰 사용 내역</CardTitle>
                        <CardDescription>최근 30일간의 토큰 사용 기록입니다.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {history.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">사용 내역이 없습니다.</div>
                ) : (
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>일시</TableHead>
                                    <TableHead>활동</TableHead>
                                    <TableHead className="text-right">사용량</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {history.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="text-gray-600">
                                            {new Date(item.created_at).toLocaleString()}
                                        </TableCell>
                                        <TableCell className="font-medium text-gray-900">
                                            {item.activity_type}
                                            {item.details && (
                                                <span className="text-xs text-gray-500 block">
                                                    {typeof item.details === 'object' 
                                                        ? (item.details as any).message || JSON.stringify(item.details)
                                                        : item.details}
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-1 text-red-600 font-medium">
                                                <ArrowDownCircle className="h-3 w-3" />
                                                -{item.tokens_used}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
