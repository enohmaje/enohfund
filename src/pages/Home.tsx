import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/home/HeroSection";
import { WhatIsSection } from "@/components/home/WhatIsSection";
import { WhyTalentFirstSection } from "@/components/home/WhyTalentFirstSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { FundingOptionsSection } from "@/components/home/FundingOptionsSection";
import { BuilderRoundsSection } from "@/components/home/BuilderRoundsSection";
import { ForBuildersSection } from "@/components/home/ForBuildersSection";
import { ForFundersSection } from "@/components/home/ForFundersSection";
import { TransparencySection } from "@/components/home/TransparencySection";
import { SocialProofSection } from "@/components/home/SocialProofSection";
import { CTASection } from "@/components/home/CTASection";

export default function Home() {
  return (
    <Layout>
      <HeroSection />
      <WhatIsSection />
      <WhyTalentFirstSection />
      <HowItWorksSection />
      <FundingOptionsSection />
      <BuilderRoundsSection />
      <ForBuildersSection />
      <ForFundersSection />
      <TransparencySection />
      <SocialProofSection />
      <CTASection />
    </Layout>
  );
}
