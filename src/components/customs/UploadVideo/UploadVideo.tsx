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
    <div className="w-full py-4 px-4 pb-6 sm:px-6 xs:px-10 min-w-0">
      {/* HEADINGS */}
      <div className="text-center">
        <Heading
          level={2}
          className="text-center !text-2xl !lg:text-2xl leading-[1.4] font-semibold mb-2"
        >
          {modalLang.uploadFiles.heading}
        </Heading>
        {canUploadVideos && (
          <>
            <SubHeading
              level={3}
              className="text-center text-xs text-placeholder-dark mb-2 font-medium"
            >
              {modalLang.uploadVideo.subHeading}
            </SubHeading>
            <br />
            <div className="mt-3 space-y-[.1rem]">
              <p className="text-xs text-placeholder-dark font-normal">
                {modalLang.uploadVideo.subSubHeading1}
              </p>
            </div>
            <br />
          </>
        )}

        {canUploadDocuments && (
          <>
            <div className="flex flex-col items-center justify-center">
              <p className="text-xs text-placeholder-dark font-normal">
                {modalLang.uploadVideo.subSubHeading1}
              </p>
              <p className="text-xs text-placeholder-dark font-normal">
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
