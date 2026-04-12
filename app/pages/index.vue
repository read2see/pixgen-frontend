<template>
  <div>
    <UPageHero
      headline="PixGen"
      title="Pixel Slop Soup Generator"
      description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus."
      :links="[{
        label: 'Start generating',
        to: '/dashboard/generate',
        trailingIcon: 'i-lucide-arrow-right',
        size: 'xl'
      }, {
        label: 'Browse feed',
        to: '/',
        icon: 'i-lucide-images',
        size: 'xl',
        color: 'neutral',
        variant: 'subtle'
      }]"
    />

    <UPageSection
      id="features"
      title="Another pixel slop generator"
      description="Lorem ipsum dolor sit amet, consectetur adipiscing elit."
      :features="[{
        icon: 'i-lucide-cookie',
        title: 'Lorem ipsum dolor',
        description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.'
      }, {
        icon: 'i-lucide-braces',
        title: 'Sit amet consectetur',
        description: 'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.'
      }, {
        icon: 'i-lucide-route',
        title: 'Adipiscing elit',
        description: 'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.'
      }, {
        icon: 'i-lucide-panels-top-left',
        title: 'Tempor incididunt',
        description: 'Duis aute irure dolor in reprehenderit in voluptate velit esse.'
      }, {
        icon: 'i-lucide-palette',
        title: 'Labore et dolore',
        description: 'Excepteur sint occaecat cupidatat non proident sunt in culpa.'
      }, {
        icon: 'i-lucide-shield-check',
        title: 'Magna aliqua',
        description: 'Mollit anim id est laborum lorem ipsum dolor sit amet.'
      }]"
    />

    <UPageSection>
      <UPageCTA
        title="Ready for your next Slop"
        description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
        variant="subtle"
        :links="[{
          label: 'Create account',
          to: '/register',
          trailingIcon: 'i-lucide-arrow-right',
          color: 'primary'
        }, {
          label: 'Log in',
          to: '/login',
          icon: 'i-lucide-log-in',
          color: 'neutral',
          variant: 'outline'
        }]"
      />
    </UPageSection>
  </div>
</template>
