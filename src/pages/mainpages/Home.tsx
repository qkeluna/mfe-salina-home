/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable react/button-has-type */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import SampleCard3 from '@/assets/agents.webp';
import SampleCard2 from '@/assets/document.webp';
import { Close } from '@/assets/icons';
import SampleCard1 from '@/assets/transcribe.webp';
// import PopularAgents from '@/components/customs/Agents/PopularAgents';
import HomeCard from '@/components/customs/Home/HomeCard';
import MessageBar from '@/components/customs/MessageBar/MessageBar';
import UploadCard from '@/components/customs/MyFiles/UploadCard';
import Onboarding from '@/components/customs/Onboarding/Onboarding';
import Heading from '@/components/customs/Typography/Heading';
// import SubHeading from '@/components/customs/Typography/SubHeading';
import { Button, Input } from '@/components/ui';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import getUserDetails from '@/dataServices/salina/getUserDetails';
import useUpload from '@/hooks/useUpload';
import { ellipseText } from '@/lib/helpers/ellipseText';
// import { MAIN_ROUTES } from '@/routings/mainRoutes';
import ResumableUploadCardModal from '@/components/customs/Transcoder/ResumableUploadCardModal';
import UploadTranscoderCard from '@/components/customs/Transcoder/UploadTranscoderCard';
import UploadVideo from '@/components/customs/UploadVideo/UploadVideo';
import { terminateAllActiveTranscoder } from '@/core/services/TranscoderRegistry';
import { CHROME_WEBSTORE_URL, MAXIMUM_FILES_UPLOADS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import '@/styles/scrollbar.css';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useOnboardingStore } from '@/zustand/stores/onboardingStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { DialogTitle } from '@radix-ui/react-dialog';
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const Home = () => {
  // Ref for hidden file input
  const hiddenFileInput = useRef<HTMLInputElement>(null);

  const { setModalConfig, openUploadVideoModal, setOpenUploadVideoModal } =
    useMainStore([
      'setModalConfig',
      'openUploadVideoModal',
      'setOpenUploadVideoModal',
    ]);
  const { setCurrentFileId, currentFileId } = useFileStore();
  const { setCurrentRoomId, currentRoomId } = useChatroomStore();
  const { reset } = useAppEvents(['reset']);

  const { onBoardingValues } = useOnboardingStore();

  const { user, setUser } = useAuthStore();
  const { uploadToApp, clearUploadToApp } = useUploadStore();
  const { handleSelectFile } = useUpload();

  const { hash } = useLocation();

  const searchParams = new URLSearchParams(window.location.search);
  const goTo = searchParams.get('goto');
  const navigate = useNavigate();

  useEffect(() => {
    if (goTo) {
      setTimeout(() => {
        navigate(goTo);
      }, 1500);
    }
  }, [goTo]);

  // Get user details
  const { data: userDetailsResponse } = getUserDetails().displayUserDetails();

  // Clear upload to app on mount
  useEffect(() => {
    clearUploadToApp();
  }, []);

  // Set current file and room IDs on mount
  useEffect(() => {
    if (currentFileId && currentRoomId) {
      setCurrentFileId('');
      setCurrentRoomId('');
    }

    if (!userDetailsResponse?.salina_walkthrough && userDetailsResponse) {
      setModalConfig({
        modalOpen: true,
        modalChildren: <Onboarding />,
        modalClass:
          'w-[min(100%,38rem)] p-10 overflow-hidden bg-onboarding-background',
      });
    }
  }, [onBoardingValues, userDetailsResponse]);

  // Set user on mount
  useEffect(() => {
    if (userDetailsResponse) {
      const updatedUserDetails = { ...user, ...userDetailsResponse };

      setUser(updatedUserDetails);
    }
  }, [userDetailsResponse]);

  return (
    <div className="scrollbar flex h-full flex-col items-center rounded-lg bg-background-main">
      <div className="h-full w-full px-4 md:h-[719px] md:w-[706px] md:px-0">
        <div className="mt-12 text-left">
          <Heading className="text text-3xl font-semibold !leading-[1.2] md:text-4xl lg:text-[40px]">
            Hello {ellipseText(user?.username, 20)}
            {user?.username?.length < 20 && ','}
            <br />
            How can I help you today?
          </Heading>
        </div>

        <div className="my-10 flex flex-col items-center justify-center gap-4 min-[540px]:flex-row">
          <HomeCard
            id="first-block"
            img={SampleCard1}
            text="Upload and transcribe a video for me"
            action={() => {
              setModalConfig({
                modalChildren: hash.includes('resumable') ? (
                  // <UploadCardModal />
                  <ResumableUploadCardModal />
                ) : (
                  <UploadTranscoderCard />
                ),

                modalOpen: true,
                onClose: () => {
                  reset();
                  terminateAllActiveTranscoder();
                },
                modalClass: 'w-full max-w-[570px]',
              });
            }}
          />
          <HomeCard
            id="second-block"
            img={SampleCard2}
            text="Upload and chat with your file"
            action={() => {
              setModalConfig({
                modalChildren: <UploadVideo canUploadDocuments />,
                modalOpen: true,
                onClose: () => reset(),
                modalClass: 'w-full max-w-[570px]',
              });
            }}
          />
          {/* TEMPORARILY COMMENTED - Agent HomeCard */}
          {/* <HomeCard
            id="third-block"
            img={SampleCard3}
            text="Explore and chat with our agents"
            action={() => {
              window.location.href = `${window.location.origin}/my-agents/agents?sort=top_all_time`;
            }}
          /> */}

          <HomeCard
            id="third-block"
            img={SampleCard3}
            text="Add Salina to your browser"
            action={() => {
              window.open(CHROME_WEBSTORE_URL, '_blank')?.focus();
            }}
          />
        </div>

        {/* Search Bar */}
        <div className="pb-10">
          {/* <HomeSearchBar /> */}
          <MessageBar />
        </div>
      </div>

      {/* TEMPORARILY COMMENTED - All Agent Sections */}
      {/* <div className="bg-background-main w-full py-6 px-4 md:px-24">
        <div className="flex items-center justify-between w-full my-8 ">
          <Heading className="font-semibold" level={3}>
            Popular Agents
          </Heading>
          <div
            onClick={() => {
              window.location.href = `${MAIN_ROUTES.AGENTS.DEFAULT}?sort=top_all_time`;
            }}
          >
            <SubHeading className="font-medium cursor-pointer !text-primary-500">
              View All
            </SubHeading>
          </div>
        </div>

        <div className="md:max-w-[calc(100vw-11vw)] relative">
          <PopularAgents sort="top_all_time" />
        </div>

        <div className="flex items-center justify-between w-full my-8">
          <Heading className="font-semibold" level={3}>
            New Agents
          </Heading>
          <div
            onClick={() => {
              window.location.href = `${MAIN_ROUTES.AGENTS.DEFAULT}?sort=rising`;
            }}
          >
            <SubHeading className="font-medium cursor-pointer !text-primary-500">
              View All
            </SubHeading>
          </div>
        </div>

        <div className="md:max-w-[calc(100vw-11vw)] relative">
          <PopularAgents sort="rising" />
        </div>

        <div className="flex items-center justify-between w-full my-8">
          <Heading className="font-semibold" level={3}>
            Hot Agents
          </Heading>
          <div
            onClick={() => {
              window.location.href = `${MAIN_ROUTES.AGENTS.DEFAULT}?sort=hot_agents`;
            }}
          >
            <SubHeading className="font-medium cursor-pointer !text-primary-500">
              View All
            </SubHeading>
          </div>
        </div>

        <div className="md:max-w-[calc(100vw-11vw)] relative">
          <PopularAgents sort="hot_agents" />
        </div>
      </div> */}

      {/* Video Transcription Modal */}
      <Dialog open={openUploadVideoModal}>
        <DialogContent
          className="border-stroke-card"
          onInteractOutside={(e) => {
            e.preventDefault();
          }}
          hideCloseButton
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
            }
          }}
        >
          <DialogHeader>
            <DialogTitle>
              <span className="text-2xl font-bold">Upload Video</span>
            </DialogTitle>
          </DialogHeader>

          <Button
            id="clear-upload-home"
            tabIndex={-1}
            className="absolute right-0"
            variant="ghost"
            icon={<Close className={cn('w-4')} />}
            onClick={() => {
              clearUploadToApp();
              setOpenUploadVideoModal(false);
            }}
          />

          {uploadToApp.UploadedFiles &&
            uploadToApp.UploadedFiles.length !== 0 &&
            uploadToApp.UploadedFiles.map((item) => {
              return (
                <UploadCard
                  callBackFunc={() => setOpenUploadVideoModal(false)}
                  key={item.title}
                  upload={item}
                  uploadFrom="homeBlock"
                />
              );
            })}
        </DialogContent>
      </Dialog>

      <Input
        id="file-input-home"
        type="file"
        multiple={false}
        onChange={(e) => handleSelectFile(e, MAXIMUM_FILES_UPLOADS)}
        ref={hiddenFileInput}
        className="hidden"
        accept="application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain"
      />
    </div>
  );
};

export default Home;
