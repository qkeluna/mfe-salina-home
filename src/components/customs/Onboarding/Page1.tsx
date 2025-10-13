/* eslint-disable import/no-cycle */
import PersonOnBoard from '@/assets/icons/PersonOnBoard';
import { ONBOARDING } from '@/lib/lang/onboardingLang';

const Page1 = () => {
  // const { theme } = useTheme();

  return (
    <div className="flex w-full flex-col items-center justify-center gap-6">
      <PersonOnBoard className="fixed bottom-0 left-0 text-icon-main" />

      <div className="space-y-2 text-center">
        <div className="gap-y-0">
          <p className="text-2xl font-bold text-icon-main">
            {ONBOARDING.FirstPage.Heading1}
          </p>

          <p className="text-2xl font-bold text-icon-main">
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
