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
    <div className="flex flex-col h-full">
      {/* Modal Title and Subtitle */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-text-paragraph mb-1">
          Upload Your Video or Try a Sample
        </h2>
        <p className="sm:text-[16px] xl:text-[18px] text-text-paragraph/80">
          Showcase your content by uploading a video,
        </p>
        <p className="sm:text-[16px] xl:text-[18px] text-text-paragraph/80">
          or see how it works with one of our samples.
        </p>
      </div>
      {/* Cards Layout */}
      <div className="flex-1 flex xl:flex-row flex-col gap-4 w-full">
        <div
          className={`xl:flex-[2] w-full min-h-[361px] h-full bg-card-main border border-stroke-card rounded-lg p-4 flex items-center justify-center shadow-sm ${
            activeCard === 'sample' ? 'opacity-50 pointer-events-none' : ''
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
          className={`xl:flex-[1] w-full min-h-[361px] h-full bg-card-main border border-stroke-card rounded-lg p-4 flex flex-col items-center justify-center shadow-sm ${
            activeCard === 'upload' ? 'opacity-50 pointer-events-none' : ''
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
          className="min-w-[120px] my-5"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default UploadModal;
