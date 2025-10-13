import Button from '@/components/ui/button';
import { terminateAllActiveTranscoder } from '@/core/services/TranscoderRegistry';
import { updateUserDetailService } from '@/dataServices/auth/updateUserDetails';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useState } from 'react';
import { useMutation } from 'react-query';
import UploadTranscoderCard from '../Transcoder/UploadTranscoderCard';
import SampleVideoUploadCard from './SampleVideoUploadCard';

const UploadModal = () => {
  const { closeModal } = useMainStore(['closeModal']);
  const { user, setUser } = useAuthStore();
  const [activeCard, setActiveCard] = useState<'upload' | 'sample' | null>(
    null,
  );

  const { updateUserDetails } = updateUserDetailService();
  const { mutateAsync: userDetailsMutation } = useMutation(updateUserDetails);

  const handleUploadActive = () => {
    setActiveCard('upload');
  };

  const handleSampleActive = () => {
    setActiveCard('sample');
  };

  const handleReset = () => {
    setActiveCard(null);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Modal Title and Subtitle */}
      <div className="mb-8 text-center">
        <h2 className="mb-1 text-2xl font-bold text-text-paragraph">
          Upload Your Video or Try a Sample
        </h2>
        <p className="text-text-paragraph/80 sm:text-[16px] xl:text-[18px]">
          Showcase your content by uploading a video,
        </p>
        <p className="text-text-paragraph/80 sm:text-[16px] xl:text-[18px]">
          or see how it works with one of our samples.
        </p>
      </div>
      {/* Cards Layout */}
      <div className="flex w-full flex-1 flex-col gap-4 xl:flex-row">
        <div
          className={`flex h-full min-h-[361px] w-full items-center justify-center rounded-lg border border-stroke-card bg-card-main p-4 shadow-sm xl:flex-[2] ${
            activeCard === 'sample' ? 'pointer-events-none opacity-50' : ''
          }`}
        >
          <UploadTranscoderCard
            disabled={activeCard === 'sample'}
            onReset={handleReset}
            callBackFunc={handleUploadActive}
          />
        </div>
        {/* Right Card: Sample Video */}
        <div
          className={`flex h-full min-h-[361px] w-full flex-col items-center justify-center rounded-lg border border-stroke-card bg-card-main p-4 shadow-sm xl:flex-[1] ${
            activeCard === 'upload' ? 'pointer-events-none opacity-50' : ''
          }`}
        >
          <SampleVideoUploadCard
            onSampleSelect={handleSampleActive}
            onSampleComplete={handleReset}
            disabled={activeCard === 'upload'}
          />
        </div>
      </div>
      {/* Footer: Cancel Button */}
      <div className="flex justify-end">
        <Button
          variant="outline"
          onClick={() => {
            terminateAllActiveTranscoder();
            userDetailsMutation({ salina_walkthrough: true });
            const updatedUser = { ...user, salina_walkthrough: true };
            setUser(updatedUser);
            closeModal();
          }}
          className="my-5 min-w-[120px]"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default UploadModal;
