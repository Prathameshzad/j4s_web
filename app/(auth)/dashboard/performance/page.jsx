'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { PageHeader, Card, Badge, Spinner } from '@/component/ui/CustomUI';
import { 
  TrendingUp, Award, Clock, BookOpen, AlertCircle, 
  CheckCircle2, Target, BarChart2, Star 
} from 'lucide-react';
import { useAuth } from '@/app/context/AuthContext';
import { useStudentPerformance } from '@/hooks/usePerformance';
import { DishuEmpty } from '@/components/Dishu';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';

export default function PerformanceDashboard() {
  const { selectedRole, selectedProfile, selectedChild } = useAuth();
  
  const studentId = useMemo(() => {
    if (selectedRole === 'PARENT') return selectedChild?.id || selectedChild?.profileId || selectedChild?.userId;
    if (selectedRole === 'STUDENT') return selectedProfile?.profileId || selectedProfile?.id || selectedProfile?.details?.id || selectedProfile?.userId;
    return null;
  }, [selectedRole, selectedProfile, selectedChild]);

  // Debugging extraction issues
  console.log('Performance Hook - Extracted ID:', studentId, 'Role:', selectedRole);

  const { data, loading, error } = useStudentPerformance(studentId);

  if (!['STUDENT', 'PARENT'].includes(selectedRole)) {
    return (
      <div className="p-6">
        <PageHeader title="Performance analytics" subtitle="Not accessible for this role." />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 flex flex-col items-center justify-center text-center h-[60vh]">
        <AlertCircle size={48} className="text-danger mb-4 opacity-60" />
        <h2 className="text-base font-bold text-ink">Failed to load analytics</h2>
        <p className="text-sm text-muted-ink mt-2">{error || 'No performance data available.'}</p>
      </div>
    );
  }

  const {
    studentName, className, latestResult, trendData, 
    growthScore, attendancePercentage, homeworkPercentage,
    strongSubjects, weakSubjects, insights
  } = data;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto p-4 md:p-6 space-y-6"
    >
      <PageHeader 
        title={`${selectedRole === 'PARENT' ? studentName + "'s " : ''}Exam dashboard`}
        subtitle={`Academic analytics & exam results • ${className}`}
      />

      {/* KPI Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-muted-ink">Growth score</span>
            <div className="h-10 w-10 flex items-center justify-center bg-grape-soft text-grape rounded-xl">
              <Target size={16} />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-ink">{growthScore}</span>
            <span className="text-sm text-faint font-medium"> / 100</span>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-muted-ink">Latest exam</span>
            <div className="h-10 w-10 flex items-center justify-center bg-sky-soft text-sky rounded-xl">
              <TrendingUp size={16} />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-ink">
              {latestResult ? Math.round(latestResult.percentage) : '--'}%
            </span>
            {latestResult && (
              <p className="text-xs text-muted-ink mt-1 truncate">{latestResult.exam?.name}</p>
            )}
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-muted-ink">Class rank</span>
            <div className="h-10 w-10 flex items-center justify-center bg-sun-soft text-sun rounded-xl">
              <Award size={16} />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-ink">{latestResult?.rank || '--'}</span>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-muted-ink">Attendance</span>
            <div className="h-10 w-10 flex items-center justify-center bg-mint-soft text-mint rounded-xl">
              <Clock size={16} />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-ink">{attendancePercentage}%</span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Trend Graph */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-ink flex items-center gap-2">
                <BarChart2 size={18} className="text-brand" />
                Performance trajectory
              </h3>
              <p className="text-xs text-muted-ink mt-1">Percentage across chronological exams</p>
            </div>
          </div>
          
          <div className="h-[280px] w-full">
            {trendData && trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EBEBEB" />
                  <XAxis 
                    dataKey="examName" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: '#717171' }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: '#717171' }} 
                    domain={[0, 100]}
                  />
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '12px', border: '1px solid #EBEBEB', boxShadow: '0 4px 12px rgb(0 0 0 / 0.08)' }}
                    formatter={(value) => [`${Math.round(value)}%`, 'Score']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="percentage" 
                    stroke="#E8702A" 
                    strokeWidth={3}
                    dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                    activeDot={{ r: 6, fill: '#E8702A', stroke: '#fff', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-ink text-sm">
                Not enough exam data to show trends.
              </div>
            )}
          </div>
        </Card>

        {/* AI Insights & Strengths */}
        <div className="space-y-6">
          <Card className="p-5">
            <h3 className="text-base font-bold text-ink flex items-center gap-2 mb-4">
              <Star size={18} className="text-sun" />
              Automated insights
            </h3>
            {insights && insights.length > 0 ? (
              <ul className="space-y-3">
                {insights.map((insight, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-ink-soft bg-surface-alt p-3 rounded-xl">
                    <CheckCircle2 size={16} className="text-mint mt-0.5 shrink-0" />
                    <span className="leading-tight">{insight}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-ink">More data required to generate insights.</p>
            )}
          </Card>

          <Card className="p-5">
            <h3 className="text-base font-bold text-ink flex items-center gap-2 mb-4">
              <BookOpen size={18} className="text-mint" />
              Subject overview
            </h3>
            
            <div className="space-y-4">
              <div>
                <span className="text-[13px] font-bold text-ink-soft">Strengths</span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {strongSubjects?.length > 0 ? strongSubjects.map(s => (
                    <Badge key={s} variant="success">{s}</Badge>
                  )) : <span className="text-xs text-muted-ink">None identified yet</span>}
                </div>
              </div>

              <div>
                <span className="text-[13px] font-bold text-ink-soft">Focus needed</span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {weakSubjects?.length > 0 ? weakSubjects.map(s => (
                    <Badge key={s} variant="error">{s}</Badge>
                  )) : <span className="text-xs text-muted-ink">All subjects performing well</span>}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Detailed Exam Results */}
      <div className="mt-8">
        <h2 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
          <BookOpen className="text-brand" size={20} />
          Detailed exam results
        </h2>
        
        {data.allResults && data.allResults.length > 0 ? (
          <div className="space-y-6">
            {data.allResults.map((result) => (
              <Card key={result.id} className="overflow-hidden">
                <div className="bg-white border-b border-line px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-ink">{result.exam.name}</h3>
                    <p className="text-sm text-muted-ink">
                      Date: {new Date(result.exam.startDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs font-medium text-muted-ink">Percentage</p>
                      <p className="text-xl font-bold text-ink">{Math.round(result.percentage)}%</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-muted-ink">Grade</p>
                      <Badge variant={result.isPassed ? "success" : "error"} className="mt-1">
                        {result.grade || (result.isPassed ? 'Pass' : 'Fail')}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-ink-soft">
                    <thead className="bg-surface-alt text-xs text-muted-ink border-b border-line">
                      <tr>
                        <th className="px-6 py-4 font-bold">Subject</th>
                        <th className="px-6 py-4 font-bold text-center">Marks obtained</th>
                        <th className="px-6 py-4 font-bold text-center">Max marks</th>
                        <th className="px-6 py-4 font-bold text-center">Passing marks</th>
                        <th className="px-6 py-4 font-bold text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.subjectResults.map((sr) => (
                        <tr key={sr.id} className="border-b border-line hover:bg-surface-alt transition-colors">
                          <td className="px-6 py-4 font-medium text-ink">{sr.subject.name}</td>
                          <td className="px-6 py-4 text-center font-bold text-ink-soft">
                            {sr.isAbsent ? <span className="text-danger">Absent</span> : sr.marksObtained}
                          </td>
                          <td className="px-6 py-4 text-center text-muted-ink">{sr.maxMarks}</td>
                          <td className="px-6 py-4 text-center text-muted-ink">{sr.passMarks}</td>
                          <td className="px-6 py-4 text-right">
                            <Badge variant={sr.isPassed ? "success" : "error"}>
                              {sr.isPassed ? "Pass" : "Fail"}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-surface-alt">
                      <tr>
                        <td className="px-6 py-4 font-bold text-ink text-sm">Total</td>
                        <td className="px-6 py-4 text-center font-bold text-ink text-base">{result.totalMarks}</td>
                        <td className="px-6 py-4 text-center font-bold text-ink">{result.maxTotalMarks}</td>
                        <td colSpan={2}></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <DishuEmpty
              title="No exam results yet"
              message="Your detailed exam marks will show up here once the institute publishes the results."
            />
          </Card>
        )}
      </div>

    </motion.div>
  );
}
