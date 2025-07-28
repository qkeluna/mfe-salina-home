/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */

import Note from '@/assets/icons/Note';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ModeToggleIcon, ModeToggleItems } from '@/components/ui/mode-toggle';
import { CONFIG } from '@/config/config';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAuthStore } from '@/zustand/stores/authStore';

import { Astronaut, ChatBubbleIcon, Feedback, File } from '@/assets/icons';
import FolderLibrary from '@/assets/icons/FolderLibrary';
import PlusWithCircle from '@/assets/icons/PlusWithCirle';
import { useTheme } from '@/providers/ThemeProvider';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import {
  ProfileSidebarItem,
  ProfileSidebarTriggerButton,
} from './ProfileSideBarItem';

type Props = {
  isSidebarOpen: boolean;
};

function getIndexFromEnd<T>(items: T[], fromLast: number): number {
  return items.length - fromLast;
}

const Sidebar = ({ isSidebarOpen }: Props) => {
  const { user } = useAuthStore();
  const { theme } = useTheme();

  const sidebarItems = [
    {
      key: 'home',
      label: 'New Chat',
      onClick: () => {
        window.location.href = `${window.location.origin}/chats`;
      },
      icon: <PlusWithCircle className="text-icon-main" />,
      route: '/home',
    },
    {
      key: 'chats',
      label: 'Chats',
      onClick: () => {
        window.location.href = `${window.location.origin}/chats`;
      },
      icon: <ChatBubbleIcon className="text-icon-main stroke-icon-main" />,
      route: MAIN_ROUTES.CHAT_HOMEPAGE,
    },
    {
      key: 'files',
      label: 'Files',
      onClick: () => {
        window.location.href = `${window.location.origin}/files`;
      },
      icon: <File className="size-5 text-icon-main stroke-icon-main" />,
      disabled: false,
      route: MAIN_ROUTES.FILES,
    },
    {
      key: 'projects',
      label: 'Projects',
      onClick: () => {
        window.location.href = `${window.location.origin}${MAIN_ROUTES.PROJECTS.DASHBOARD}`;
      },
      icon: (
        <FolderLibrary className="size-5 text-icon-main stroke-icon-main" />
      ),
      disabled: false,
      route: MAIN_ROUTES.PROJECTS.DASHBOARD,
    },
    {
      key: 'agents',
      label: 'Agents',
      onClick: () => {
        window.location.href = `${window.location.origin}/my-agents`;
      },
      icon: <Astronaut className="text-icon-main" />,
      route: MAIN_ROUTES.AGENTS,
    },
    {
      key: 'notes',
      label: 'Notes',
      onClick: () => {
        window.location.href = `${window.location.origin}/notes`;
      },
      route: MAIN_ROUTES.NOTES,
      icon: <Note className="size-5 text-icon-main" />,
    },

    {
      key: 'appearance',
      label: `${theme} mode` || 'Appearance',
      tooltipContent: 'Appearance',
      type: 'custom',
      child: {
        dropdownTrigger: <ModeToggleIcon />,
        dropdownContent: <ModeToggleItems />,
      },
      route: '/appearance',
    },

    {
      key: 'feedback',
      label: 'Feedback',
      onClick: () => {
        window.open('https://salinaapp.canny.io', '_blank');
      },
      route: 'https://salinaapp.canny.io',
      icon: <Feedback className="text-icon-main" />,
    },

    {
      key: 'profile',
      label: user?.username || 'username',
      tooltipContent: 'Profile',
      type: 'custom',
      child: {
        dropdownTrigger: <ProfileSidebarTriggerButton />,
        dropdownContent: <ProfileSidebarItem />,
      },
      route: '/profile',
    },
  ];

  return (
    <div
      className={cn(
        'flex flex-col justify-between gap-4 mt-3 h-full cursor-default items-center px-2 flex-1 w-full',
      )}
    >
      <div
        className={cn(
          'flex flex-col gap-2 w-full flex-1 ',
          !isSidebarOpen && 'items-center',
        )}
      >
        {sidebarItems.map((item, index) => {
          return (
            <TooltipWrapper
              content={item.tooltipContent || item.label}
              side="right"
              tooltipContentProps={{
                sideOffset: 5,
                className: cn(isSidebarOpen && 'hidden'),
              }}
            >
              <div
                id={`${item.key}-button-sidebar`}
                className={cn(
                  'flex items-center gap-2 cursor-pointer p-[.1rem]',
                  item.disabled && 'pointer-events-none opacity-50',
                  // pathname.includes(item?.route as string || '') && 'bg-hover-icon',
                  index === getIndexFromEnd(sidebarItems, 3) && 'mt-auto',
                  isSidebarOpen && 'hover:bg-hover-icon rounded-md',
                )}
                key={item.key}
                onClick={item?.onClick}
              >
                {item.type === 'custom' ? (
                  <div className="p-1 flex items-center gap-3 w-full">
                    <CustomDropDown
                      dropdownTrigger={
                        <p
                          className={cn(
                            'text-xs font-normal text-icon-main flex items-center gap-2 w-full',
                            item.key !== 'profile' && 'capitalize',
                          )}
                        >
                          {item.child.dropdownTrigger}
                          {isSidebarOpen && (
                            <span className="ml-1 text-xs font-normal text-icon-main">
                              {item.label}
                            </span>
                          )}
                        </p>
                      }
                      dropdownContent={item.child.dropdownContent}
                    />
                  </div>
                ) : (
                  <>
                    <div className={cn('p-1')}>{item.icon}</div>

                    <span
                      className={cn(
                        'text-xs font-normal text-icon-main',
                        !isSidebarOpen && 'hidden',
                      )}
                    >
                      {item.label}
                    </span>
                  </>
                )}
              </div>
            </TooltipWrapper>
          );
        })}
      </div>

      <div className="w-full hidden">
        <div
          className={cn(
            'flex justify-center items-center ',
            isSidebarOpen && 'justify-start ',
          )}
        >
          <span
            className={`text-xxs text-center text-icon-main/40 m-0 ${
              isSidebarOpen ? 'mt-0 text-left' : ''
            }`}
            // className={cn(
            //   'text-xxs text-center text-black/40 m-0 mt-4',
            //   isSidebarOpen && 'mt-2',
            // )}
          >
            {CONFIG.APP_VERSION}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

const CustomDropDown = ({
  dropdownTrigger,
  dropdownContent,
}: {
  dropdownTrigger: React.ReactNode;
  dropdownContent: React.ReactNode;
}) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className=" w-full">
        {dropdownTrigger}
      </DropdownMenuTrigger>
      <DropdownMenuContent>{dropdownContent}</DropdownMenuContent>
    </DropdownMenu>
  );
};
