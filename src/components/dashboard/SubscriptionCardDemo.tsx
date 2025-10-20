import { Crown, Calendar } from 'lucide-react';

// Mock Card Components
const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-xl border bg-card text-card-foreground shadow-sm ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`flex flex-col space-y-1.5 p-6 ${className}`}>
    {children}
  </div>
);

const CardTitle = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <h3 className={`text-2xl font-semibold leading-none tracking-tight ${className}`}>
    {children}
  </h3>
);

const CardContent = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`p-6 pt-0 ${className}`}>
    {children}
  </div>
);

// Active Pro subscription data
const subscription = {
  plan: 'pro',
  status: 'active',
  creditsPerMonth: 100,
  creditsUsed: 47,
  currentPeriodEnd: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString() // 15 days from now
};

const SubscriptionCard = () => {
  return (
    <Card className="bg-gradient-to-br from-white/90 to-teal-50/80 dark:from-slate-900/90 dark:to-teal-950/80 backdrop-blur-sm border-teal-200/50 dark:border-teal-800/50 hover:border-teal-300/70 dark:hover:border-teal-700/70 transition-all duration-300 group max-w-md">
      <CardHeader className="pb-16">
        <CardTitle className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-teal-500 via-teal-600 to-teal-700 dark:from-teal-400 dark:via-teal-500 dark:to-teal-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow duration-300">
            <Crown className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Subscription</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 font-normal">Your current plan</p>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Plan Status Card */}
        <div className="bg-gradient-to-r from-teal-50/80 via-teal-50/60 to-teal-50/40 dark:from-teal-950/60 dark:via-teal-900/40 dark:to-teal-950/20 rounded-lg p-4 border border-teal-200/40 dark:border-teal-800/40 relative overflow-hidden">
          {/* Subtle animated background */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-teal-100/30 dark:via-teal-800/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-slate-900 dark:text-white capitalize flex items-center gap-2">
                <Crown className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                {subscription.plan} Plan
              </span>
              <span className="text-xs px-3 py-1 rounded-full font-medium bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800">
                {subscription.status}
              </span>
            </div>

            <div className="text-2xl font-bold text-teal-600 dark:text-teal-400 mb-1 flex items-baseline gap-1">
              {subscription.creditsPerMonth}
              <span className="text-sm text-slate-600 dark:text-slate-400 font-normal">Credits</span>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>Per month</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Renews {new Date(subscription.currentPeriodEnd).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric'
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Usage Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600 dark:text-slate-400">Credits used this month</span>
            <span className="font-medium text-slate-900 dark:text-white">
              {subscription.creditsUsed} / {subscription.creditsPerMonth}
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-500 to-teal-600 dark:from-teal-400 dark:to-teal-500 transition-all duration-300 ease-out"
              style={{
                width: `${(subscription.creditsUsed / subscription.creditsPerMonth) * 100}%`
              }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SubscriptionCard;