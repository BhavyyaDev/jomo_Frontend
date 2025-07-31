import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Chart } from '../ui/Chart';

interface UsageData {
  date: string;
  credits: number;
  generations: number;
}

interface UsageChartProps {
  data: UsageData[];
  title?: string;
  type?: 'credits' | 'generations';
}

export const UsageChart: React.FC<UsageChartProps> = ({ 
  data, 
  title = 'Usage Analytics',
  type = 'credits'
}) => {
  const chartData = data.map(item => ({
    name: new Date(item.date).toLocaleDateString('en', { 
      month: 'short', 
      day: 'numeric' 
    }),
    value: type === 'credits' ? item.credits : item.generations,
  }));

  const totalValue = data.reduce((sum, item) => 
    sum + (type === 'credits' ? item.credits : item.generations), 0
  );

  const averageValue = Math.round(totalValue / data.length);

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">
            {title}
          </CardTitle>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary">
              {totalValue}
            </p>
            <p className="text-sm text-muted-foreground">
              Avg: {averageValue}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Chart 
            data={chartData} 
            type="bar" 
            height={200}
            className="mb-4"
          />
          
          {/* Legend */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-primary rounded-full"></div>
                <span className="text-muted-foreground">
                  {type === 'credits' ? 'Credits Used' : 'Generations'}
                </span>
              </div>
            </div>
            <div className="text-muted-foreground">
              Last {data.length} days
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};