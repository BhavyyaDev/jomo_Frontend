# Accessibility Testing Checklist for Subscription Components

## Manual Testing Checklist

### Keyboard Navigation Testing

#### SubscriptionPlans Component
- [ ] Tab through all plan cards
- [ ] Verify focus indicators are visible on all buttons
- [ ] Press Enter/Space on Subscribe buttons
- [ ] Verify disabled buttons cannot be activated
- [ ] Tab order follows logical flow (left to right, top to bottom)

#### PlanChangeModal Component
- [ ] Open modal and verify focus moves to modal
- [ ] Tab through all interactive elements in modal
- [ ] Test checkbox with Space key
- [ ] Press Escape to close modal (when not loading)
- [ ] Verify focus returns to trigger button after closing
- [ ] Test with loading state - Escape should not close

#### CancelSubscriptionModal Component
- [ ] Open modal and verify focus moves to modal
- [ ] Navigate radio buttons with arrow keys
- [ ] Tab to textarea and type
- [ ] Press Escape to close modal (when not loading)
- [ ] Verify focus returns to trigger button after closing
- [ ] Test with loading state - Escape should not close

#### SubscriptionManagement Component
- [ ] Tab through all plan cards in "Change Your Plan" section
- [ ] Verify focus indicators on all buttons
- [ ] Test Cancel Subscription button
- [ ] Test Upgrade/Downgrade buttons

#### SubscriptionPage Component
- [ ] Tab through page header
- [ ] Test "Try Again" button in error state
- [ ] Verify logical tab order throughout page

### Screen Reader Testing

#### General Tests (All Components)
- [ ] All headings are announced correctly
- [ ] All buttons have descriptive labels
- [ ] All form controls have associated labels
- [ ] Decorative icons are hidden (not announced)
- [ ] Status messages are announced automatically
- [ ] Error messages are announced immediately
- [ ] Loading states are announced

#### SubscriptionPlans Component
- [ ] Plan list is announced as a list
- [ ] Each plan card is announced as a list item
- [ ] Current plan badge is announced
- [ ] Popular plan badge is announced
- [ ] Plan features are announced as a list
- [ ] Button states (disabled, loading) are announced
- [ ] Success/error messages are announced

#### PlanChangeModal Component
- [ ] Modal title is announced when opened
- [ ] Modal description is announced
- [ ] Plan comparison is announced as a group
- [ ] Current and target plan details are announced
- [ ] Checkbox label and description are associated
- [ ] Dynamic notices (scheduled/immediate) are announced
- [ ] Error messages are announced immediately

#### CancelSubscriptionModal Component
- [ ] Modal title is announced when opened
- [ ] Modal description is announced
- [ ] Radio group label is announced
- [ ] Each radio option and description are associated
- [ ] Character count updates are announced
- [ ] Impact information is announced when immediate is selected
- [ ] Error messages are announced immediately

#### SubscriptionManagement Component
- [ ] Section headings are announced
- [ ] Subscription status is announced
- [ ] Billing details are announced
- [ ] Plan features list is announced
- [ ] Cancellation notice is announced (if present)
- [ ] Scheduled change notice is announced (if present)
- [ ] Available plans list is announced

#### SubscriptionPage Component
- [ ] Page title is announced
- [ ] Page description is announced
- [ ] Loading state is announced
- [ ] Error state is announced

### Screen Reader Specific Tests

#### NVDA (Windows)
- [ ] Test with Firefox
- [ ] Test with Chrome
- [ ] Verify all ARIA attributes work correctly
- [ ] Test forms mode for radio buttons and checkboxes

#### JAWS (Windows)
- [ ] Test with Internet Explorer/Edge
- [ ] Test with Chrome
- [ ] Verify all ARIA attributes work correctly
- [ ] Test virtual cursor navigation

#### VoiceOver (macOS)
- [ ] Test with Safari
- [ ] Test with Chrome
- [ ] Use rotor to navigate headings
- [ ] Use rotor to navigate form controls
- [ ] Use rotor to navigate landmarks

#### VoiceOver (iOS)
- [ ] Test on iPhone
- [ ] Test on iPad
- [ ] Swipe navigation works correctly
- [ ] Double-tap to activate works correctly

#### TalkBack (Android)
- [ ] Test on Android device
- [ ] Swipe navigation works correctly
- [ ] Double-tap to activate works correctly

### Visual Testing

#### Focus Indicators
- [ ] All interactive elements have visible focus indicators
- [ ] Focus indicators have sufficient contrast (3:1 minimum)
- [ ] Focus indicators are not obscured by other elements
- [ ] Focus indicators are consistent across components

#### Color Contrast
- [ ] Text has sufficient contrast (4.5:1 for normal text)
- [ ] Large text has sufficient contrast (3:1 for 18pt+)
- [ ] Interactive elements have sufficient contrast
- [ ] Status indicators don't rely on color alone

#### Touch Targets
- [ ] All buttons are at least 44x44 pixels
- [ ] Adequate spacing between touch targets
- [ ] Touch targets work on mobile devices

### Automated Testing

#### axe DevTools
- [ ] Run axe scan on SubscriptionPlans component
- [ ] Run axe scan on PlanChangeModal component
- [ ] Run axe scan on CancelSubscriptionModal component
- [ ] Run axe scan on SubscriptionManagement component
- [ ] Run axe scan on SubscriptionPage component
- [ ] Fix all violations found
- [ ] Verify no critical or serious issues remain

#### Lighthouse
- [ ] Run Lighthouse accessibility audit
- [ ] Aim for 100% accessibility score
- [ ] Fix any issues identified
- [ ] Verify all ARIA attributes are valid

#### WAVE
- [ ] Run WAVE on each component
- [ ] Check for errors (red icons)
- [ ] Review alerts (yellow icons)
- [ ] Verify structural elements (blue icons)
- [ ] Check ARIA usage (purple icons)

### Browser Testing

#### Desktop Browsers
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

#### Mobile Browsers
- [ ] Safari iOS (latest)
- [ ] Chrome Android (latest)
- [ ] Samsung Internet (latest)

### Assistive Technology Combinations

#### Recommended Combinations
- [ ] NVDA + Firefox (Windows)
- [ ] JAWS + Chrome (Windows)
- [ ] VoiceOver + Safari (macOS)
- [ ] VoiceOver + Safari (iOS)
- [ ] TalkBack + Chrome (Android)

### Specific Feature Tests

#### Modal Focus Trapping
- [ ] Focus stays within modal when open
- [ ] Tab from last element goes to first element
- [ ] Shift+Tab from first element goes to last element
- [ ] Focus returns to trigger on close

#### Dynamic Content
- [ ] Success messages are announced
- [ ] Error messages are announced
- [ ] Loading states are announced
- [ ] Status changes are announced
- [ ] Character count updates are announced

#### Form Controls
- [ ] All labels are associated with controls
- [ ] Required fields are indicated
- [ ] Error messages are associated with fields
- [ ] Help text is associated with fields
- [ ] Validation messages are announced

#### Lists and Groups
- [ ] Plan lists are properly marked up
- [ ] Feature lists are properly marked up
- [ ] Radio groups are properly marked up
- [ ] Button groups are properly marked up

### Edge Cases

#### Loading States
- [ ] Buttons show loading state correctly
- [ ] Loading spinners have accessible labels
- [ ] Keyboard navigation disabled during loading
- [ ] Screen readers announce loading state

#### Error States
- [ ] Error messages are descriptive
- [ ] Error messages are associated with fields
- [ ] Error messages are announced immediately
- [ ] Error recovery is clear

#### Disabled States
- [ ] Disabled buttons have aria-disabled
- [ ] Disabled buttons have visual indicators
- [ ] Disabled buttons cannot be activated
- [ ] Screen readers announce disabled state

#### Empty States
- [ ] Empty states have descriptive text
- [ ] Empty states are announced by screen readers
- [ ] Empty states provide guidance

## Testing Tools

### Browser Extensions
- axe DevTools
- WAVE
- Lighthouse
- Accessibility Insights

### Screen Readers
- NVDA (Free, Windows)
- JAWS (Paid, Windows)
- VoiceOver (Built-in, macOS/iOS)
- TalkBack (Built-in, Android)

### Testing Services
- WebAIM Contrast Checker
- Color Oracle (Color blindness simulator)
- Funkify (Disability simulator)

## Success Criteria

### Must Pass
- [ ] No critical or serious axe violations
- [ ] Lighthouse accessibility score ≥ 95%
- [ ] All keyboard navigation works
- [ ] All screen reader tests pass
- [ ] All WCAG 2.1 Level A criteria met
- [ ] All WCAG 2.1 Level AA criteria met

### Should Pass
- [ ] No moderate axe violations
- [ ] Lighthouse accessibility score = 100%
- [ ] All WCAG 2.1 Level AAA criteria met (where applicable)

## Notes

- Test with real users with disabilities when possible
- Document any issues found and their resolutions
- Retest after fixing issues
- Keep this checklist updated as components change
- Consider automated testing in CI/CD pipeline

## Resources

- [WCAG 2.1 Quick Reference](https://www.w3.org/WAI/WCAG21/quickref/)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [WebAIM Resources](https://webaim.org/resources/)
- [Deque University](https://dequeuniversity.com/)
