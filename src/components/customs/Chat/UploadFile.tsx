import { useState } from 'react';
import Heading from '../Typography/Heading';
// import FileInput from './FileInput';
import FromComputer from '../UploadVideo/FromComputer';

// interface Props {
//   refetch: () => void;
// }

const UploadFile = () => {
  const [activeMode, setActiveMode] = useState<'none' | 'upload' | 'link'>(
    'none',
  );
  return (
    <div className="xs:px-10 w-full min-w-0 px-4 py-4 pb-6 sm:px-6">
      {/* HEADINGS */}
      <div className="text-center">
        <Heading level={3} className="mb-2 text-center font-bold">
          Attach File
        </Heading>

        <br />
      </div>

      {/* UPLOAD FROM COMPUTER */}
      {/* <FileInput refetch={refetch} /> */}

      {activeMode !== 'link' && (
        <FromComputer
          canUploadDocuments
          setActiveMode={setActiveMode}
          uploadFrom="/chat"
        />
      )}
    </div>
  );
};
export default UploadFile;
