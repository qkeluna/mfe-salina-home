/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable jsx-a11y/label-has-associated-control */
import { modalLang } from '@/lib/lang/modalLang';
import { useEffect, useState } from 'react';
// import { useLocation } from 'react-router-dom';
// import { MessageType } from '@/lib/typings/IBebotChatHistory';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import Heading from '../Typography/Heading';
import SubHeading from '../Typography/SubHeading';
import FromComputer from './FromComputer';

interface Props {
  isInHomeCard?: boolean;
  canUploadDocuments?: boolean;
  canUploadVideos?: boolean;
  multipleFiles?: boolean;
  uploadFrom?: '/chat' | '/home';
}

const UploadVideo = ({
  isInHomeCard,
  canUploadDocuments,
  multipleFiles,
  canUploadVideos,
  uploadFrom,
}: Props) => {
  const { resetState: resetUploadStore, setFileUploadError } = useUploadStore();
  const [activeMode, setActiveMode] = useState<'none' | 'upload' | 'link'>(
    'none',
  );

  useEffect(() => {
    resetUploadStore();
    setFileUploadError('');
  }, []);

  return (
    <div className="xs:px-10 w-full min-w-0 px-4 py-4 pb-6 sm:px-6">
      {/* HEADINGS */}
      <div className="text-center">
        <Heading
          level={2}
          className="!lg:text-2xl mb-2 text-center !text-2xl font-semibold leading-[1.4]"
        >
          {modalLang.uploadFiles.heading}
        </Heading>
        {canUploadVideos && (
          <>
            <SubHeading
              level={3}
              className="mb-2 text-center text-xs font-medium text-placeholder-dark"
            >
              {modalLang.uploadVideo.subHeading}
            </SubHeading>
            <br />
            <div className="mt-3 space-y-[.1rem]">
              <p className="text-xs font-normal text-placeholder-dark">
                {modalLang.uploadVideo.subSubHeading1}
              </p>
            </div>
            <br />
          </>
        )}

        {canUploadDocuments && (
          <>
            <div className="flex flex-col items-center justify-center">
              <p className="text-xs font-normal text-placeholder-dark">
                {modalLang.uploadVideo.subSubHeading1}
              </p>
              <p className="text-xs font-normal text-placeholder-dark">
                {modalLang.uploadVideo.subSubHeading2}
              </p>
            </div>
            <br />
          </>
        )}
      </div>

      {/* UPLOAD FROM COMPUTER */}
      {activeMode !== 'link' && (
        <FromComputer
          canUploadDocuments={canUploadDocuments}
          canUploadVideos={canUploadVideos}
          setActiveMode={setActiveMode}
          isInHomeCard={isInHomeCard}
          multipleFiles={multipleFiles}
          uploadFrom={uploadFrom}
        />
      )}

      {canUploadVideos && (
        <>
          {/* {activeMode === 'none' && (
            <Flex variant="centered" className="gap-4 my-8">
              <div className="border-t flex-1 border-[#CBD5E1]" />
              <BodyText level={4}>OR</BodyText>
              <div className="border-t flex-1 border-[#CBD5E1]" />
            </Flex>
          )} */}

          {/* INSERT YT LINK */}
          {/* {activeMode !== 'upload' && (
            <FromLink
              setActiveMode={setActiveMode}
              isInHomeCard={isInHomeCard}
              multipleFiles={multipleFiles}
            />
          )} */}
        </>
      )}
    </div>
  );
};

export default UploadVideo;
