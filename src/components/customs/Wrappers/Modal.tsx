/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import Close from '@/assets/icons/Close';
import { updateUserDetailService } from '@/dataServices/auth/updateUserDetails';
import { useAnimation } from '@/hooks/useAnimation';
import { ls } from '@/lib/ls';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useCriticalOperationsStore } from '@/zustand/stores/criticalOperationsStore';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEffect } from 'react';
import { useMutation } from 'react-query';

interface Props {
  children: React.ReactNode;
  rootClassName?: string;
  className?: string;
  open: boolean;
  onClose: () => void;
  closeButtonClassName?: string;
  isOnboarding?: boolean;
}

const Modal = ({
  children,
  rootClassName,
  className,
  open,
  onClose,
  closeButtonClassName,
  isOnboarding = false,
}: Props) => {
  const { fadeIn, fadeOut, scaleIn, scaleOut } = useAnimation();
  const { resetFolder } = useFolderStore();
  const { updateUserDetails } = updateUserDetailService();
  const { mutateAsync: userDetailsMutation } = useMutation(updateUserDetails);
  const { user: userDetails, setUser: setUserDetails } = useAuthStore();
  const { clearAll } = useCriticalOperationsStore();
  const { modalConfig } = useMainStore(['modalConfig']);
  const { openLanguageConfigurationModal } = transcribeStore([
    'openLanguageConfigurationModal',
  ]);
  const { isUploadingFile, isVideoAttaching } = useChatStore([
    'isUploadingFile',
    'isVideoAttaching',
  ]);

  const {
    state: { user },
  } = ls.get('unified_salina_user');

  useEffect(() => {
    if (open) {
      fadeIn();
      scaleIn('+=0.1');
    } else {
      scaleOut();
      fadeOut();
    }
  }, [open]);

  const closeModal = () => {
    if (isUploadingFile && isVideoAttaching) return;
    onClose();
    resetFolder();
  };

  // Use isOnboarding from props or modalConfig
  const shouldHandleOnboarding = isOnboarding || modalConfig?.isOnboarding;

  return (
    <div
      id="custom-modal"
      onClick={(e: any) => {
        if (
          e?.target?.classList.contains('parent') &&
          !!user.salina_walkthrough &&
          !openLanguageConfigurationModal // if language configuration modal is open, don't close the modal by clicking outside
        ) {
          closeModal();
        }
      }}
      className={cn(
        'parent fixed inset-0 isolate z-[50] flex w-full items-center justify-center overflow-auto !bg-trans-200',
        rootClassName,
      )}
      // className={`fixed parent invisible fade z-[50] isolate !bg-trans-200 inset-0 w-full h-full ${rootClassName} overflow-auto px-2`}
    >
      {/* fixed parent invisible fade z-[50] isolate !bg-trans-200 inset-0 w-full h-full ${rootClassName} overflow-auto px-2 */}

      <div
        className={cn(
          'scale child scale-0 rounded-md bg-background-main p-2 text-text-paragraph',
          className,
        )}

        // className={` bg-[#FFFFFF] scale scale-0  rounded-md p-2 child ${className}`}
      >
        {/* bg-[#FFFFFF] scale scale-0 absolute top-1/2 left-1/2 -translate-y-1/2  -translate-x-1/2  rounded-md p-2 child ${className} */}
        <div
          id="modal-close-button"
          onClick={() => {
            if (shouldHandleOnboarding) {
              userDetailsMutation({ salina_walkthrough: true });
              const updatedUser = { ...userDetails, salina_walkthrough: true };
              setUserDetails(updatedUser);
            }

            clearAll();
            closeModal();
          }}
          className={cn(
            'absolute right-4 top-4 cursor-pointer',
            isUploadingFile && isVideoAttaching && 'pointer-events-none',
          )}
        >
          <Close
            className={cn(
              'w-4',
              closeButtonClassName,
              isUploadingFile && isVideoAttaching && 'text-icon-main/50',
            )}
          />
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
