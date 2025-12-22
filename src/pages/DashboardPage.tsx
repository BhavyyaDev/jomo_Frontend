import { useAuth0 } from '@auth0/auth0-react';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';
import {
  TrendingUp,
  Users,
  Image,
  Zap,
  CreditCard,
  Target,
} from 'lucide-react';
import { Layout } from '../components/layout';
import { AnalyticsCard } from '../components/dashboard/AnalyticsCard';
import { UsageChart } from '../components/dashboard/UsageChart';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';
import DashboardCreativeCard from '../components/dashboard/QuickActionsWidget';
import {
  creditBalanceState,
  generationJobsState,
  businessProfilesState,
} from '../state/atoms';
import { Button } from '../components/ui/Button';
import SubscriptionCard from '../components/dashboard/SubscriptionCardDemo';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth0();
  const navigate = useNavigate();
  const creditBalance = useRecoilValue(creditBalanceState);
  const generationJobs = useRecoilValue(generationJobsState);
  const profiles = useRecoilValue(businessProfilesState);

  if (!user) {
    return null;
  }

  // Calculate analytics
  const completedJobs = generationJobs.filter(
    job => job.status === 'completed'
  );
  const successRate =
    generationJobs.length > 0
      ? (completedJobs.length / generationJobs.length) * 100
      : 0;

  // Mock usage data for charts
  const usageData = [
    { date: '2024-01-15', credits: 8, generations: 4 },
    { date: '2024-01-16', credits: 12, generations: 6 },
    { date: '2024-01-17', credits: 6, generations: 3 },
    { date: '2024-01-18', credits: 15, generations: 7 },
    { date: '2024-01-19', credits: 10, generations: 5 },
    { date: '2024-01-20', credits: 9, generations: 4 },
    { date: '2024-01-21', credits: 14, generations: 8 },
  ];

  // Mock activity data
  const activities = [
    {
      id: '1',
      type: 'generation' as const,
      title: 'Poster Generated',
      description: 'Business template for Tech Startup profile',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      status: 'success' as const,
    },
    {
      id: '2',
      type: 'profile' as const,
      title: 'Profile Updated',
      description: 'Updated brand colors and logo',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      status: 'success' as const,
    },
    {
      id: '3',
      type: 'credit' as const,
      title: 'Credits Recharged',
      description: 'Monthly credit allocation received',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      status: 'success' as const,
    },
    {
      id: '4',
      type: 'generation' as const,
      title: 'Generation Failed',
      description: 'Template processing error',
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      status: 'error' as const,
    },
  ];

  const handleCreatePoster = () => navigate('/templates');
  const handleBrowseTemplates = () => navigate('/templates');

  return (
    <Layout showBreadcrumbs={false}>
      <div className='space-y-6'>
        <DashboardCreativeCard />
        {/* Welcome Header */}
        <div className='hidden rounded-2xl border border-primary/20 border-red-500 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 p-6'>
          <div className='flex flex-col items-start justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0'>
            <div className='flex items-center space-x-4'>
              {user.picture && (
                <div className='relative'>
                  <img
                    src={user.picture}
                    alt='Profile'
                    className='h-16 w-16 rounded-xl shadow-lg ring-2 ring-primary/20'
                  />
                  <div className='absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-2 border-background bg-green-500'></div>
                </div>
              )}
              <div>
                <h1 className='text-2xl font-bold text-foreground'>
                  Good{' '}
                  {new Date().getHours() < 12
                    ? 'morning'
                    : new Date().getHours() < 18
                      ? 'afternoon'
                      : 'evening'}
                  , {user.name?.split(' ')[0]}! 👋
                </h1>
                <p className='text-muted-foreground'>
                  Here's what's happening with your account today.
                </p>
              </div>
            </div>
            <div className='flex items-center space-x-3'>
              <Button
                onClick={handleCreatePoster}
                className='bg-primary hover:bg-primary/90'
              >
                <Zap className='mr-2 h-4 w-4' />
                Create Poster
              </Button>
            </div>
          </div>
        </div>

        {/* Analytics Cards */}
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
          <AnalyticsCard
            title='Available Credits'
            value={creditBalance}
            change={{ value: 12, type: 'increase', period: 'this month' }}
            icon={<CreditCard className='h-6 w-6' />}
            color='primary'
          />
          <AnalyticsCard
            title='Total Generations'
            value={generationJobs.length}
            change={{ value: 8, type: 'increase', period: 'this week' }}
            icon={<Image className='h-6 w-6' />}
            color='success'
          />
          <AnalyticsCard
            title='Success Rate'
            value={`${Math.round(successRate)}%`}
            change={{ value: 5, type: 'increase', period: 'this month' }}
            icon={<Target className='h-6 w-6' />}
            color='warning'
          />
          <AnalyticsCard
            title='Active Profiles'
            value={profiles.length}
            change={{ value: 0, type: 'neutral', period: 'no change' }}
            icon={<Users className='h-6 w-6' />}
            color='danger'
          />
        </div>

        {/* Main Content Grid */}
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
          {/* Left Column - Charts */}
          <div className='space-y-6 lg:col-span-2'>
            {/* Usage Charts */}
            <div className='grid grid-cols-1 gap-4 xl:grid-cols-2'>
              <UsageChart
                data={usageData}
                title='Credits Usage'
                type='credits'
              />
              <UsageChart
                data={usageData}
                title='Generations'
                type='generations'
              />
            </div>

            {/* Activity Feed */}
            <ActivityFeed
              activities={activities}
              title='Recent Activity'
              maxItems={5}
            />
          </div>

          {/* Right Column - Sidebar */}
          <div className='lg:col-span-1'>
            <SubscriptionCard />
          </div>
        </div>

        {/* Bottom CTA Section */}
        <div className='rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 p-6'>
          <div className='flex flex-col items-center justify-between space-y-4 sm:flex-row sm:space-y-0'>
            <div className='flex items-center space-x-4'>
              <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10'>
                <TrendingUp className='h-6 w-6 text-primary' />
              </div>
              <div>
                <h3 className='text-lg font-semibold text-foreground'>
                  Ready to create more?
                </h3>
                <p className='text-sm text-muted-foreground'>
                  Explore our template library and start your next project
                </p>
              </div>
            </div>
            <div className='flex items-center space-x-3'>
              <Button
                variant='outline'
                onClick={() => navigate('/help')}
                className='border-primary/20 hover:bg-primary/5'
              >
                Get Help
              </Button>
              <Button
                onClick={handleBrowseTemplates}
                className='bg-primary hover:bg-primary/90'
              >
                Browse Templates
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
