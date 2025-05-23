import UploadCardModal from '@/components/customs/Transcoder/UploadCardModal';
import Button from '@/components/ui/button';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useState } from 'react';
import SampleVideoUploadCard from './SampleVideoUploadCard';

const UploadModal = () => {
  const { closeModal } = useMainStore(['closeModal']);
  const [activeCard, setActiveCard] = useState<'upload' | 'sample' | null>(
    null,
  );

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
    <div className="p-6 sm:p-10 bg-background-main rounded-lg flex flex-col gap-8">
      {/* Modal Title and Subtitle */}
      <div className="text-center mb-2">
        <h2 className="text-4xl font-bold text-text-paragraph mb-1">
          Upload Your Video or Try a Sample
        </h2>
        <p className="text-lg text-text-paragraph/80">
          Showcase your content by uploading a video,
        </p>
        <p className="text-lg text-text-paragraph/80">
          or see how it works with one of our samples.
        </p>
      </div>
      {/* Cards Layout */}
      <div className="flex flex-col md:flex-row gap-6 md:gap-8 w-full items-stretch justify-center">
        {/* Left Card: Upload File */}
        <div
          className={`flex-[2] min-w-[350px] min-h-[450px] bg-card-main border border-stroke-card rounded-lg p-6 flex flex-col justify-between shadow-sm ${activeCard === 'sample' ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <UploadCardModal
            fromChat={false}
            onUploadStart={handleUploadActive}
            onUploadComplete={handleReset}
            disabled={activeCard === 'sample'}
          />
        </div>
        {/* Right Card: Sample Video */}
        <div
          className={`flex-[1] min-w-[350px] min-h-[450px] bg-card-main border border-stroke-card rounded-lg p-6 flex flex-col justify-between shadow-sm ${activeCard === 'upload' ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <SampleVideoUploadCard
            onSampleSelect={handleSampleActive}
            onSampleComplete={handleReset}
            disabled={activeCard === 'upload'}
          />
        </div>
      </div>
      {/* Footer: Cancel Button */}
      <div className="flex justify-end mt-6">
        <Button
          variant="outline"
          onClick={() => closeModal()}
          className="min-w-[120px]"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default UploadModal;
