import React from 'react';
import { useRecoilValue } from 'recoil';
import { subscriptionState } from '../state/atoms';
import { PricingPlans } from '../components/PricingPlans';
import { Layout } from '../components/layout';

export const SubscriptionPage: React.FC = () => {
  const subscription = useRecoilValue(subscriptionState);
  const currentPlanId = subscription?.plan || 'free';

  return (
    <Layout>
      <PricingPlans currentPlanId={currentPlanId} />
    </Layout>
  );
};
