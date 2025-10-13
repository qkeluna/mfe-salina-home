/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable react/no-array-index-key */
import { Button } from '@/components/ui';
import { onBoardingService } from '@/dataServices/salina/onBoardingService';
import { ONBOARDING } from '@/lib/lang/onboardingLang';
import { useMainStore } from '@/zustand/stores/mainStore';
// import { useOnboardingStore } from '@/zustand/stores/onboardingStore';
import UploadModal from '@/components/customs/Onboarding/UploadModal';
import { terminateAllActiveTranscoder } from '@/core/services/TranscoderRegistry';
import { updateUserDetailService } from '@/dataServices/auth/updateUserDetails';
import useMediaQuery from '@/hooks/useMediaQuery';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useState } from 'react';
import { useMutation } from 'react-query';

const Onboarding = () => {
  // const [activeIndex, setActiveIndex] = useState(0);

  // const { onBoardingValues } = useOnboardingStore();

  const { user, setUser } = useAuthStore();
  const { postOnboardingDetails } = onBoardingService();
  const { isLoading: onboardingLoading } = useMutation(postOnboardingDetails);

  const { updateUserDetails } = updateUserDetailService();
  const { mutateAsync: userDetailsMutation } = useMutation(updateUserDetails);

  const { closeModal, setModalConfig } = useMainStore([
    'closeModal',
    'setModalConfig',
  ]);

  // Add step state: 0 = name input, 1 = sample video upload
  const [step, setStep] = useState(0);
  const isIpadView = useMediaQuery('(max-width: 820px)');

  const handleWalkthroughDone = async () => {
    // const { firstName, userType } = onBoardingValues;

    // const onBoardingPayload = {
    //   first_name: firstName,
    //   user_account_type: userType,
    // work_info: {
    //   company_name: companyName,
    //   role,
    //   work,
    // },
    // interests,
    // discovered_from_platform: platforms,
    // };

    // console.log('Onboarding Payload:', onBoardingPayload);

    // const { clearStorage } = useOnboardingStore.persist;

    // try {
    //   await onboardingMutation(onBoardingPayload);
    //   // Instead of closeModal(), go to next step
    //   setStep(1);
    // } catch (errorResponse) {
    //   const { message, serverResponse } =
    //     extractServerErrorMessage(errorResponse);

    //   toast({
    //     variant: 'destructive',
    //     title: toastLang.error,
    //     description: message || serverResponse || 'Onboarding Error',
    //   });
    // }
    setStep(1);
    setModalConfig({
      modalOpen: true,
      modalChildren: <UploadModal />,
      modalClass: `min-h-[400px] max-h-[calc(100%-10rem)] h-[calc(100vh-10rem)] w-5/6 rounded-[8px] p-6 sm:p-10 overflow-auto 
      ${isIpadView && 'h-[calc(100vh-10rem)] !w-5/6 sm:p-10'}`,
      isOnboarding: true,
      onClose: () => {
        terminateAllActiveTranscoder();
      },
    });
  };

  return (
    <div className="mt-2 max-h-[80vh]">
      {step === 0 && (
        <>
          {ONBOARDING.PAGES.length > 0 && (
            <div key={`Onboarding-item-${ONBOARDING.PAGES[0].id}`} className="">
              {ONBOARDING.PAGES[0].page}
            </div>
          )}
          <div className="mt-6 flex items-center justify-center space-x-4">
            <Button
              id="skip-button-onboarding"
              variant="outline"
              onClick={() => {
                userDetailsMutation({ salina_walkthrough: true });
                const updatedUser = { ...user, salina_walkthrough: true };
                setUser(updatedUser);
                closeModal();
              }}
              disabled={onboardingLoading}
            >
              Skip
            </Button>
            <Button
              id="next-button-onboarding"
              onClick={handleWalkthroughDone}
              disabled={onboardingLoading}
            >
              Continue
            </Button>
          </div>
        </>
      )}
      {/* {step === 1 && <UploadModal />} */}
    </div>
  );
};

export default Onboarding;
