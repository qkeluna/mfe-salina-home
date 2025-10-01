/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-unstable-nested-components */
import SalinaLogoWIthName from '@/assets/icons/SalinaLogoWithName';
import SidebarToggle from '@/assets/icons/SidebarToggle';
import NotificationBanner from '@/components/customs/Banner/NotificationBanner';
import Sidebar from '@/components/customs/Sidebar/Sidebar';
import Timer from '@/components/customs/Timer/Timer';
import { Button } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Toaster } from '@/components/ui/toaster';
import { CONFIG } from '@/config/config';
import useIdleTimeout from '@/hooks/useIdleTimeout';
import { mainLang } from '@/lib/lang/mainLang';
import { ILayout } from '@/lib/typings/ILayout';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import '@/styles/scrollbar.css';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useRef } from 'react';
import { AiFillInfoCircle } from 'react-icons/ai';
import { useLocation } from 'react-router-dom';

const MainpageLayout = ({ className, children }: ILayout) => {
  const parentRef = useRef<HTMLDivElement | null>(null);
  const { pathname } = useLocation();
  const isTranscription =
    pathname.includes('/transcription') || pathname.includes('/video');
  const isDocumentChatView = pathname.includes('/document');
  const isFilesRoute = pathname.includes('/files');
  const isInEmbedAgentRoute = pathname.includes('/agent/embed');
  const isInEmbedAgentCustomizePage = pathname === '/agents/embed/instruct-bot';
  const isInEmbedChatRoute = pathname === '/embed/chat';
  const isNotes = pathname.includes('/notes');
  const isInChatHomeRoute = pathname === '/chats/home';
  const isInConnectRoute = pathname === MAIN_ROUTES.CONNECT;
  const isInChatPage = pathname === '/chat';
  const isLearn = pathname.includes('/learn');
  const isInVideoShare = pathname === '/video/shared';

  const { removeUser, removeSalinaToken } = useAuthStore();
  const {
    isInactiveModalOpen,
    setIsInactiveModalOpen,
    isSidebarOpen,
    setIsSidebarOpen,
  } = useMainStore([
    'isInactiveModalOpen',
    'setIsInactiveModalOpen',
    'isSidebarOpen',
    'setIsSidebarOpen',
  ]);
  const { theme } = useTheme();

  const minutes = 30;
  const milliseconds = minutes * 60 * 1000;

  const chat = 'bg-nav-main w-full overflow-y-auto rounded-lg p-1';
  const chatHome = 'bg-nav-main overflow-hidden w-full rounded-lg p-2';
  const agents = 'h-screen grid grid-cols-1 w-full overflow-hidden';
  const defaultClass = `overflow-y-auto h-[calc(100vh)] overflow-hidden w-full p-2 pl-0 ${!isDocumentChatView && 'flex flex-col bg-nav-main'}`;

  const handleClassName = () => {
    return isInChatPage &&
      !pathname.includes('/agents') &&
      !pathname.includes('/home')
      ? chat
      : isInChatHomeRoute || isInConnectRoute
        ? chatHome
        : pathname.includes('/agents')
          ? agents
          : defaultClass;
  };

  const handleOnLogout = () => {
    removeUser();
    removeSalinaToken();
    window.location.reload();
    window.location.href = AUTH_ROUTES.LOGIN;
    setIsInactiveModalOpen(false);
  };

  useIdleTimeout(milliseconds, () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    setIsInactiveModalOpen(true);
    window.postMessage({ event: 'logout', reason: 'idle_timeout' }, '*'); // trigger extension logout
  });

  return (
    <>
      {isInEmbedAgentRoute && (
        <div className="h-screen">
          {children}
          <Toaster />
        </div>
      )}

      {!isInEmbedAgentRoute && (
        <div
          ref={parentRef}
          className={cn(
            'bg-background-home flex w-full flex-col !overflow-hidden',
            className,
          )}
        >
          <div>
            <NotificationBanner />
          </div>

          <div
            className={cn(
              'flex h-screen items-start justify-start', // has banner h-[calc(100svh-1rem)]
            )}
          >
            <div
              className={cn(
                'hidden h-full cursor-pointer select-none flex-col items-center bg-nav-main pb-6 min-[850px]:flex',
                theme !== 'light' && 'border-stroke-card/50',
              )}
            >
              <div
                className={cn(
                  'mb-1 mt-3 flex items-center gap-3',
                  isSidebarOpen && 'w-[200px] pl-[.9rem]',
                )}
              >
                <Button
                  variant="ghost"
                  className="w-fit p-0 hover:bg-transparent"
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  icon={
                    <SidebarToggle className="size-[1.2rem] text-text-paragraph" />
                  }
                />

                {isSidebarOpen && (
                  <div className="flex flex-shrink-0 items-center gap-2">
                    <a
                      href={MAIN_ROUTES.HOME}
                      className="flex-shrink-0"
                      aria-label="Salina Logo"
                    >
                      <SalinaLogoWIthName className="h-[1.5rem] flex-shrink-0" />
                    </a>
                    <p className="text-xxs text-text-paragraph opacity-50">
                      {CONFIG.APP_VERSION.replace('-alpha', '')}
                    </p>
                  </div>
                )}
              </div>

              <Sidebar isSidebarOpen={isSidebarOpen} />
            </div>

            <div className="flex w-full flex-col rounded-lg">
              {/* Contents */}
              <div
                className={cn(
                  `${handleClassName()}`,
                  isTranscription &&
                    'h-[calc(100svh)] overflow-hidden rounded-none bg-transparent',
                  isLearn && 'h-[calc(100vh-78px)] rounded-none bg-red-500/0',
                  isFilesRoute && 'm-0 h-[calc(100vh)] w-full rounded-none',
                  isInEmbedChatRoute && 'rounded-none bg-transparent',
                  isNotes && 'h-[calc(100vh - 100px)] m-0 w-full rounded-none',
                  isInVideoShare &&
                    'mx-0 mt-0 h-[calc(100svh-3rem)] w-[100%] bg-input-and-foreground-main',
                  isInEmbedAgentCustomizePage &&
                    'mx-0 mt-0 h-[calc(100svh-3.5rem)] w-[100%] bg-background-100',
                  isDocumentChatView &&
                    'h-[calc(100svh)] w-full overflow-hidden',
                )}
              >
                {children}
                <Toaster />
              </div>
            </div>
          </div>

          <AlertDialog open={isInactiveModalOpen}>
            <AlertDialogContent className="border-none shadow-inputFocused">
              <AlertDialogHeader>
                <AlertDialogDescription
                  className={cn(
                    'flex items-start gap-4',
                    theme !== 'light' && 'text-text-paragraph',
                  )}
                >
                  <AiFillInfoCircle className="text-[#faad14]" />
                  {mainLang.idleMessage}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <Button
                  id="logout-button-main"
                  className="border-none bg-card-button text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph"
                  variant="outline"
                  onClick={handleOnLogout}
                >
                  {mainLang.logoutButton}
                </Button>
                <Button
                  id="submit-button-main"
                  onClick={() => setIsInactiveModalOpen(false)}
                >
                  <Timer onSubmit={handleOnLogout} />
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </>
  );
};

export default MainpageLayout;
