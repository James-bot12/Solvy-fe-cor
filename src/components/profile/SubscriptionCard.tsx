import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, CreditCard, Calendar } from 'lucide-react';

interface SubscriptionCardProps {
    planName: string; // e.g., "Pro Plan"
    isActive: boolean;
    expiryDate: string;
    currentTokens: number;
    maxTokens: number;
}

export function SubscriptionCard({
    planName,
    isActive,
    expiryDate,
    currentTokens,
    maxTokens,
}: SubscriptionCardProps) {
    return (
        <Card className="overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 pb-8">
                <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <CardTitle className="text-xl flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-indigo-600" />
                            구독 관리
                        </CardTitle>
                        <CardDescription>현재 이용 중인 요금제와 토큰 잔액입니다.</CardDescription>
                    </div>
                    <Badge variant={isActive ? "default" : "destructive"} className={isActive ? "bg-green-600 hover:bg-green-700" : ""}>
                        {isActive ? "이용 중" : "만료됨"}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="-mt-4">
                <div className="grid gap-6 bg-white rounded-lg p-6 shadow-sm border">
                    {/* Plan Details */}
                    <div className="flex items-center justify-between border-b pb-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                                <CreditCard className="h-5 w-5 text-indigo-600" />
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900">{planName}</p>
                                <div className="flex items-center gap-1 text-sm text-gray-500">
                                    <Calendar className="h-3 w-3" />
                                    <span>만료일: {expiryDate}</span>
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-500">다음 결제일</p>
                            <p className="font-medium text-gray-900">{expiryDate}</p>
                        </div>
                    </div>

                    {/* Token Balance */}
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <p className="font-medium text-gray-900">토큰 잔액</p>
                            <p className="text-2xl font-bold text-indigo-600">
                                {currentTokens.toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
