/* eslint-disable import/no-cycle */
import PersonOnboard from '@/assets/onboarding/PersonOnboard.svg';
import { Input, Label } from '@/components/ui';
import { ONBOARDING } from '@/lib/lang/onboardingLang';
import { useOnboardingStore } from '@/zustand/stores/onboardingStore';

const Page1 = () => {
  const { setOnboardingValues } = useOnboardingStore();
  // const { theme } = useTheme();

  return (
    <div className="flex flex-col items-center justify-center w-full gap-6">
      <img
        src={PersonOnboard}
        alt="Person Waving"
        className="fixed bottom-0 left-0"
      />

      <div className="space-y-2 text-center">
        <div className="gap-y-0">
          <p className="text-icon-main font-bold text-2xl">
            {ONBOARDING.FirstPage.Heading1}
          </p>

          <p className="text-icon-main font-bold text-2xl">
            {ONBOARDING.FirstPage.Heading2}
          </p>
        </div>

        <p className="max-w-xs">{ONBOARDING.FirstPage.SubHeading}</p>
      </div>

      {/* <div className="space-y-1 w-full max-w-xs">
        <Label className="self-start">Tell us your name</Label>
        <Input
          onChange={(e) => {
            setOnboardingValues({ firstName: e.target.value });
          }}
          placeholder="name"
        />
      </div> */}
    </div>
  );
};

export default Page1;
