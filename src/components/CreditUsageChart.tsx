import React from 'react';
import type { UsageAnalytics } from '../types';
import { Card } from './ui/Card';

interface CreditUsageChartProps {
  analytics: UsageAnalytics;
}

export const CreditUsageChart: React.FC<CreditUsageChartProps> = ({
  analytics,
}) => {
  const maxDailyUsage = Math.max(
    ...analytics.dailyUsage.map(day => day.creditsUsed)
  );
  const totalCreditsUsed = analytics.creditsUsed;
  const totalCreditsAvailable =
    analytics.creditsUsed + analytics.creditsRemaining;
  const usagePercentage =
    totalCreditsAvailable > 0
      ? (totalCreditsUsed / totalCreditsAvailable) * 100
      : 0;

  return (
    <div className='space-y-6'>
      {/* Overview Cards */}
      <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4'>
        <Card className='p-6'>
          <div className='text-center'>
            <p className='text-2xl font-bold text-blue-600 dark:text-blue-400'>
              {analytics.creditsUsed}
            </p>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Credits Used
            </p>
          </div>
        </Card>

        <Card className='p-6'>
          <div className='text-center'>
            <p className='text-2xl font-bold text-green-600 dark:text-green-400'>
              {analytics.creditsRemaining}
            </p>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Credits Remaining
            </p>
          </div>
        </Card>

        <Card className='p-6'>
          <div className='text-center'>
            <p className='text-2xl font-bold text-purple-600 dark:text-purple-400'>
              {analytics.generationsCount}
            </p>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Generations
            </p>
          </div>
        </Card>

        <Card className='p-6'>
          <div className='text-center'>
            <p className='text-2xl font-bold text-orange-600 dark:text-orange-400'>
              {analytics.averageCreditsPerGeneration.toFixed(1)}
            </p>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Avg Credits/Gen
            </p>
          </div>
        </Card>
      </div>

      {/* Usage Progress */}
      <Card className='p-6'>
        <h3 className='mb-4 text-lg font-semibold'>Credit Usage Overview</h3>
        <div className='mb-4'>
          <div className='mb-2 flex justify-between text-sm'>
            <span>Credits Used</span>
            <span>
              {totalCreditsUsed} / {totalCreditsAvailable}
            </span>
          </div>
          <div className='h-3 w-full rounded-full bg-gray-200 dark:bg-gray-700'>
            <div
              className='h-3 rounded-full bg-blue-600 transition-all duration-300'
              style={{ width: `${Math.min(usagePercentage, 100)}%` }}
            />
          </div>
          <div className='mt-1 flex justify-between text-xs text-gray-500 dark:text-gray-400'>
            <span>0%</span>
            <span>{usagePercentage.toFixed(1)}% used</span>
            <span>100%</span>
          </div>
        </div>
      </Card>

      {/* Daily Usage Chart */}
      <Card className='p-6'>
        <h3 className='mb-4 text-lg font-semibold'>Daily Usage</h3>
        <div className='space-y-4'>
          {analytics.dailyUsage.length > 0 ? (
            <div className='grid grid-cols-7 gap-2'>
              {analytics.dailyUsage.slice(-7).map((day, index) => {
                const height =
                  maxDailyUsage > 0
                    ? (day.creditsUsed / maxDailyUsage) * 100
                    : 0;
                const date = new Date(day.date);

                return (
                  <div key={index} className='text-center'>
                    <div className='mb-2 flex h-32 items-end justify-center'>
                      <div
                        className='min-h-1 w-8 rounded-t bg-blue-500 transition-all duration-300 hover:bg-blue-600'
                        style={{ height: `${Math.max(height, 5)}%` }}
                        title={`${day.creditsUsed} credits used`}
                      />
                    </div>
                    <div className='text-xs text-gray-600 dark:text-gray-400'>
                      <div>
                        {date.toLocaleDateString('en', { weekday: 'short' })}
                      </div>
                      <div>{date.getDate()}</div>
                    </div>
                    <div className='mt-1 text-xs font-medium'>
                      {day.creditsUsed}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className='py-8 text-center text-gray-500 dark:text-gray-400'>
              No usage data available for the selected period
            </div>
          )}
        </div>
      </Card>

      {/* Top Categories */}
      <Card className='p-6'>
        <h3 className='mb-4 text-lg font-semibold'>Top Template Categories</h3>
        <div className='space-y-4'>
          {analytics.topTemplateCategories.length > 0 ? (
            analytics.topTemplateCategories.map((category, index) => {
              const percentage =
                analytics.generationsCount > 0
                  ? (category.count / analytics.generationsCount) * 100
                  : 0;

              return (
                <div key={index} className='flex items-center justify-between'>
                  <div className='flex-1'>
                    <div className='mb-1 flex items-center justify-between'>
                      <span className='font-medium capitalize'>
                        {category.category}
                      </span>
                      <span className='text-sm text-gray-600 dark:text-gray-400'>
                        {category.count} generations
                      </span>
                    </div>
                    <div className='h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700'>
                      <div
                        className='h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300'
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                  <div className='ml-4 text-right'>
                    <div className='text-sm font-medium'>
                      {category.creditsUsed}
                    </div>
                    <div className='text-xs text-gray-500 dark:text-gray-400'>
                      credits
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className='py-8 text-center text-gray-500 dark:text-gray-400'>
              No category data available
            </div>
          )}
        </div>
      </Card>

      {/* Usage Tips */}
      <Card className='border-blue-200 bg-blue-50 p-6 dark:border-blue-800 dark:bg-blue-900/20'>
        <h3 className='mb-3 text-lg font-semibold text-blue-900 dark:text-blue-100'>
          💡 Usage Tips
        </h3>
        <ul className='space-y-2 text-sm text-blue-800 dark:text-blue-200'>
          <li className='flex items-start'>
            <span className='mr-2'>•</span>
            <span>Simple templates use fewer credits than complex ones</span>
          </li>
          <li className='flex items-start'>
            <span className='mr-2'>•</span>
            <span>
              Batch generate multiple posters to maximize your credits
            </span>
          </li>
          <li className='flex items-start'>
            <span className='mr-2'>•</span>
            <span>
              Preview templates before generating to avoid wasted credits
            </span>
          </li>
          <li className='flex items-start'>
            <span className='mr-2'>•</span>
            <span>
              Unused credits roll over to the next month on paid plans
            </span>
          </li>
        </ul>
      </Card>
    </div>
  );
};
